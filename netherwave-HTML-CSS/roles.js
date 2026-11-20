/**
 * Netherwave ERP — autenticación y control de acceso de demostración.
 * Persistencia localStorage. No sustituye autenticación/autorización backend.
 */
document.addEventListener("DOMContentLoaded", () => {
  const KEY_USERS="nw_users_data", KEY_ROLES="nw_roles_data";
  const modules=[
    {page:"index.html",name:"Inicio"},{page:"clientes.html",name:"Clientes"},
    {page:"productos.html",name:"Productos"},{page:"facturas.html",name:"Facturas"},
    {page:"configuracion.html",name:"Configuración"}
  ];
  const defaultsRoles={
    administrador:{name:"Administrador",pages:modules.map(m=>m.page),start:"index.html",system:true},
    gerente:{name:"Gerente",pages:modules.map(m=>m.page),start:"index.html",system:true},
    administracion:{name:"Administración",pages:["index.html","clientes.html","facturas.html"],start:"index.html",system:true},
    almacen:{name:"Almacén",pages:["productos.html"],start:"productos.html",system:true}
  };
  const defaultsUsers=[
    // Contraseña de demostración 12345678, guardada solo como hash SHA-256 con sal (ver hashPassword).
    {id:1,name:"José Luis",email:"admin@netherwave.com",salt:"5f1c9e2a7b04d3e8",hash:"96ccdd2569429f003d16071697d289b950bf7cd62afe2cc199d9ba7b457ef4bc",role:"administrador",status:"Activo"},
    {id:2,name:"Marta Ruiz",email:"gerente@netherwave.com",salt:"a83d61f0c2b9e457",hash:"053f3bbe3f8a62cf6fa79eb92d363897bde27c4c7e23ae2dfe5405af77a82020",role:"gerente",status:"Activo"},
    {id:3,name:"Pablo Ortega",email:"administracion@netherwave.com",salt:"0e7b4c19d6a2f835",hash:"cf5e29b9929d27c72ddc9efdb8ff3cb4167b2929d4d20125a1131156dc25121b",role:"administracion",status:"Activo"},
    {id:4,name:"Lucía Navas",email:"almacen@netherwave.com",salt:"c4962d8e1fa07b3c",hash:"e0083e17035349f3d66c479910c46f4b1d892ba62848444e2521e6d1f2cdfd12",role:"almacen",status:"Activo"}
  ];
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
  const roles=read(KEY_ROLES,defaultsRoles), users=read(KEY_USERS,defaultsUsers);
  // Contraseñas: solo se guarda un hash SHA-256 con una sal aleatoria por usuario, nunca la contraseña.
  const toHex=buf=>[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
  const newSalt=()=>toHex(crypto.getRandomValues(new Uint8Array(8)));
  const hashPassword=async(password,salt)=>{
    if(!window.crypto?.subtle)throw new Error("crypto.subtle no disponible");
    return toHex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(`${salt}:${password}`)));
  };
  // Migración: usuarios guardados en este navegador por versiones anteriores, con la contraseña en texto plano.
  const ready=(async()=>{
    const old=users.filter(u=>typeof u.password==="string");
    if(!old.length)return;
    for(const u of old){u.salt=u.salt||newSalt();u.hash=await hashPassword(u.password,u.salt);delete u.password;}
    write(KEY_USERS,users);
  })().catch(()=>{});
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const roleName=id=>roles[id]?.name||id;
  const rolePages=id=>roles[id]?.pages||[];
  const current=location.pathname.split("/").pop()||"index.html";
  const form=document.getElementById("formLogin");
  if(form){
    form.addEventListener("submit",async e=>{
      e.preventDefault();
      const email=document.getElementById("email")?.value.trim().toLowerCase();
      const password=document.getElementById("passwordInput")?.value||"";
      const error=document.getElementById("loginError");
      const fail=msg=>{if(error){error.textContent=msg;error.hidden=false;}};
      let user=null;
      try{
        await ready;
        const candidate=users.find(u=>u.email.toLowerCase()===email&&u.status==="Activo");
        if(candidate?.hash&&await hashPassword(password,candidate.salt)===candidate.hash)user=candidate;
      }catch{fail("Este navegador no permite comprobar la contraseña. Abre la aplicación con Live Server o con npm start.");return;}
      if(!user||!roles[user.role]){
        fail("Correo electrónico o contraseña incorrectos.");
        return;
      }
      localStorage.setItem("nw_rol",user.role);localStorage.setItem("nombreUsuario",user.name);localStorage.setItem("nw_email",user.email);
      location.href=roles[user.role].start||"index.html";
    });
    return;
  }
  const roleId=localStorage.getItem("nw_rol"), role=roles[roleId];
  if(!role){location.replace("inicioSesion.html");return;}
  if(modules.some(m=>m.page===current)&&!rolePages(roleId).includes(current)){location.replace(role.start||"index.html");return;}
  document.querySelectorAll(".sidebar__nav .sidebar__link,main a[href]").forEach(a=>{
    const dest=a.getAttribute("href");if(modules.some(m=>m.page===dest)&&!rolePages(roleId).includes(dest))a.hidden=true;
  });
  document.querySelectorAll(".user__role").forEach(el=>el.textContent=role.name);
  const username=localStorage.getItem("nombreUsuario");
  if(username)document.querySelectorAll("[data-nombre-usuario]").forEach(el=>el.textContent=username);
  document.getElementById("cerrarSesion")?.addEventListener("click",()=>{
    ["nw_rol","nombreUsuario","nw_email"].forEach(k=>localStorage.removeItem(k));
  });

  if(!current.endsWith("configuracion.html"))return;
  const admin=roleId==="administrador";
  const nav=document.querySelector(".tabs--block");
  const tabs=[...(nav?.querySelectorAll(".tabs__item")||[])];
  const cols=document.querySelector(".config__cols");
  const usersPanel=document.getElementById("panelUsuarios");
  if(!nav||!cols||!usersPanel)return;
  const extra=document.createElement("div");extra.id="nwConfigExtra";extra.hidden=true;usersPanel.after(extra);
  const ensureAdmin=()=>{if(!admin){toast("Solo el administrador puede modificar la configuración.","error");return false;}return true;};
  const toast=(msg,type="success")=>{
    let region=document.querySelector(".nw-toast-region");
    if(!region){region=document.createElement("div");region.className="nw-toast-region";document.body.append(region);}
    const el=document.createElement("div");el.className=`nw-toast nw-toast--${type}`;el.textContent=msg;region.append(el);setTimeout(()=>el.remove(),3500);
  };
  const renderUsers=()=>{
    const body=document.getElementById("nwUsuariosBody");if(!body)return;
    body.innerHTML=users.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td><span class="badge badge--info">${esc(roleName(u.role))}</span></td><td>${esc(u.status)}</td><td><button class="btn btn--small" data-edit-user="${u.id}">Editar</button> <button class="btn btn--small btn--danger" data-delete-user="${u.id}">Eliminar</button></td></tr>`).join("");
    const perms=document.getElementById("nwPermisosBody");
    const permsHead=perms?.closest("table")?.querySelector("thead tr");
    if(permsHead)permsHead.innerHTML=`<th>MÓDULO</th>${Object.values(roles).map(r=>`<th>${esc(r.name.toUpperCase())}</th>`).join("")}`;
    if(perms)perms.innerHTML=modules.map(m=>`<tr><td>${esc(m.name)}</td>${Object.entries(roles).map(([id,r])=>`<td>${r.pages.includes(m.page)?'<span class="badge badge--success">Sí</span>':'<span class="muted">No</span>'}</td>`).join("")}</tr>`).join("");
  };
  const userForm=()=>{
    const roleOptions=Object.entries(roles).map(([id,r])=>`<option value="${esc(id)}">${esc(r.name)}</option>`).join("");
    return `<section class="panel nw-config-form"><div class="panel__inner"><h2 class="panel__title">Añadir usuario</h2><form id="nwUserForm" class="form--grid">
      <label class="field">Nombre<input class="field__input" name="name" required></label>
      <label class="field">Correo electrónico<input class="field__input" type="email" name="email" required></label>
      <label class="field">Contraseña<input class="field__input" type="password" name="password" minlength="6" required></label>
      <label class="field">Rol<select class="field__input" name="role">${roleOptions}</select></label>
      <label class="field">Estado<select class="field__input" name="status"><option>Activo</option><option>Inactivo</option></select></label>
      <div class="field field--full"><button class="btn btn--primary" type="submit">Guardar usuario</button></div>
    </form></div></section>`;
  };
  const rolesForm=()=>{
    const roleCards=Object.entries(roles).map(([id,r])=>`<div class="nw-role-card"><strong>${esc(r.name)}</strong><span>${r.pages.length} módulos</span><button type="button" class="btn btn--small" data-edit-role="${esc(id)}">Editar permisos</button>${r.system?'<small>Rol del sistema</small>':`<button type="button" class="btn btn--small btn--danger" data-delete-role="${esc(id)}">Eliminar rol</button>`}</div>`).join("");
    return `<section class="panel nw-config-form"><div class="panel__inner"><h2 class="panel__title">Roles disponibles</h2><div class="nw-role-list">${roleCards}</div><h2 class="panel__title">Crear rol personalizado</h2><form id="nwRoleForm" class="form--grid"><label class="field field--full">Nombre del rol<input class="field__input" name="name" required maxlength="32"></label><div class="field field--full"><strong>Permisos por módulo</strong><div class="nw-check-grid">${modules.map(m=>`<label><input type="checkbox" name="pages" value="${m.page}"> ${m.name}</label>`).join("")}</div></div><div class="field field--full"><button class="btn btn--primary" type="submit">Crear rol</button></div></form></div></section>`;
  };
  const settingsPanel=(title,description,fields,key)=>`<section class="panel nw-config-form"><div class="panel__inner"><h2 class="panel__title">${title}</h2><p class="panel__subtitle">${description}</p><form class="form--grid" data-settings="${key}">${fields}<div class="field field--full"><button class="btn btn--primary" type="submit">Guardar configuración</button></div></form></div></section>`;
  const extraPanels=[
    settingsPanel("Impuestos y divisas","Parámetros fiscales y moneda de trabajo.",`
      <label class="field">IVA predeterminado (%)<input class="field__input" type="number" name="iva" min="0" max="100" step=".01" value="21"></label>
      <label class="field">IRPF (%)<input class="field__input" type="number" name="irpf" min="0" max="100" step=".01" value="0"></label>
      <label class="field">Moneda<select class="field__input" name="currency"><option value="EUR">Euro (€)</option><option value="USD">Dólar ($)</option><option value="GBP">Libra (£)</option></select></label>`,"tax"),
    settingsPanel("Seguridad y notificaciones","Preferencias de sesión y avisos de la aplicación.",`
      <label class="field">Tiempo de sesión (minutos)<input class="field__input" type="number" name="session" min="5" max="1440" value="30"></label>
      <label class="field">Máximo de intentos de acceso<input class="field__input" type="number" name="attempts" min="3" max="20" value="5"></label>
      <div class="field field--full nw-check-grid"><label><input type="checkbox" name="notifyInvoices" checked> Avisos de facturas</label><label><input type="checkbox" name="notifyStock" checked> Avisos de stock bajo</label><label><input type="checkbox" name="notifySecurity" checked> Avisos de seguridad</label></div>`,"security"),
    settingsPanel("Integraciones API","Configuración de ejemplo para preparar futuras conexiones externas.",`
      <label class="field">Nombre de integración<input class="field__input" name="integration" value="ERP Netherwave"></label>
      <label class="field">Entorno<select class="field__input" name="environment"><option>Desarrollo</option><option>Pruebas</option><option>Producción</option></select></label>
      <label class="field field--full">URL de webhook<input class="field__input" type="url" name="webhook" placeholder="https://ejemplo.com/webhook"></label>
      <div class="field field--full"><label><input type="checkbox" name="apiEnabled"> Activar integración (demostración local)</label></div>`,"api")
  ];
  extra.innerHTML=extraPanels.join("");
  const render=()=>renderUsers();
  const showTab=i=>{
    tabs.forEach((t,n)=>t.classList.toggle("is-active",n===i));
    cols.hidden=i!==0;usersPanel.hidden=i!==1;extra.hidden=i<2;
    if(i>=2){[...extra.children].forEach((p,n)=>p.hidden=n!==i-2);}
    if(i===1)render();
  };
  tabs.forEach((t,i)=>t.addEventListener("click",()=>showTab(i)));
  // Añadir controles de administración sin sustituir las tablas originales.
  const actionBar=document.createElement("div");actionBar.className="nw-admin-actions";
  actionBar.innerHTML='<button type="button" class="btn btn--primary" id="nwShowUserForm">+ Añadir usuario</button><button type="button" class="btn btn--ghost" id="nwShowRoleForm">+ Crear rol</button>';
  usersPanel.prepend(actionBar);
  const formsWrap=document.createElement("div");formsWrap.id="nwUserForms";usersPanel.append(formsWrap);
  document.getElementById("nwShowUserForm").addEventListener("click",()=>{if(!ensureAdmin())return;formsWrap.innerHTML=userForm();});
  document.getElementById("nwShowRoleForm").addEventListener("click",()=>{if(!ensureAdmin())return;formsWrap.innerHTML=rolesForm();});
  usersPanel.addEventListener("submit",async e=>{
    if(e.target.id==="nwUserForm"){
      if(e.target.dataset.editId)return;
      e.preventDefault();if(!ensureAdmin())return;
      const data=Object.fromEntries(new FormData(e.target));
      if(users.some(u=>u.email.toLowerCase()===data.email.toLowerCase())){toast("Ya existe un usuario con ese correo.","error");return;}
      const {password,...rest}=data,salt=newSalt();
      try{users.push({id:Date.now(),...rest,salt,hash:await hashPassword(password,salt)});}catch{toast("Este navegador no permite guardar contraseñas de forma segura.","error");return;}
      write(KEY_USERS,users);formsWrap.innerHTML="";render();toast("Usuario creado correctamente.");
    }
    if(e.target.id==="nwRoleEditForm"){
      e.preventDefault();if(!ensureAdmin())return;const id=e.target.dataset.roleId;roles[id].pages=new FormData(e.target).getAll("pages");if(!roles[id].pages.length)roles[id].start="index.html";else if(!roles[id].pages.includes(roles[id].start))roles[id].start=roles[id].pages[0];write(KEY_ROLES,roles);render();toast("Permisos actualizados.");formsWrap.innerHTML=rolesForm();
    }
    if(e.target.id==="nwRoleForm"){
      e.preventDefault();if(!ensureAdmin())return;
      const fd=new FormData(e.target),name=String(fd.get("name")||"").trim(),pages=fd.getAll("pages");
      const id=name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
      if(!id||roles[id]){toast("El nombre del rol ya existe o no es válido.","error");return;}
      roles[id]={name,pages,start:pages[0]||"index.html",system:false};write(KEY_ROLES,roles);formsWrap.innerHTML=rolesForm();render();toast("Rol creado. Ya puedes asignarlo a un usuario.");
    }
  });
  usersPanel.addEventListener("click",e=>{
    const del=e.target.closest("[data-delete-user]");if(del){if(!ensureAdmin())return;const id=Number(del.dataset.deleteUser);if(id===1){toast("No se puede eliminar el administrador principal.","error");return;}const n=users.findIndex(u=>u.id===id);if(n>=0){users.splice(n,1);write(KEY_USERS,users);render();toast("Usuario eliminado.");}}
    const edit=e.target.closest("[data-edit-user]");if(edit){if(!ensureAdmin())return;const u=users.find(x=>x.id===Number(edit.dataset.editUser));if(!u)return;formsWrap.innerHTML=userForm();const f=document.getElementById("nwUserForm");f.elements.namedItem("name").value=u.name;f.elements.namedItem("email").value=u.email;const pw=f.elements.namedItem("password");pw.value="";pw.required=false;pw.placeholder="Déjala en blanco para no cambiarla";f.elements.namedItem("role").value=u.role;f.elements.namedItem("status").value=u.status;f.querySelector("button[type=submit]").textContent="Guardar cambios";f.dataset.editId=u.id;}
    const editRole=e.target.closest("[data-edit-role]");if(editRole){if(!ensureAdmin())return;const id=editRole.dataset.editRole,r=roles[id];if(!r)return;formsWrap.innerHTML=`<section class="panel nw-config-form"><div class="panel__inner"><h2 class="panel__title">Permisos de ${esc(r.name)}</h2><form id="nwRoleEditForm"><div class="nw-check-grid">${modules.map(m=>`<label><input type="checkbox" name="pages" value="${m.page}" ${r.pages.includes(m.page)?"checked":""}> ${esc(m.name)}</label>`).join("")}</div><button class="btn btn--primary" type="submit">Guardar permisos</button></form></div></section>`;document.getElementById("nwRoleEditForm").dataset.roleId=id;}
    const delRole=e.target.closest("[data-delete-role]");if(delRole){if(!ensureAdmin())return;const id=delRole.dataset.deleteRole;if(users.some(u=>u.role===id)){toast("Hay usuarios asignados a este rol.","error");return;}delete roles[id];write(KEY_ROLES,roles);formsWrap.innerHTML=rolesForm();toast("Rol eliminado.");}
  });
  // Edición de usuario: interceptar el mismo formulario y actualizar el registro.
  usersPanel.addEventListener("submit",async e=>{
    if(e.target.id!=="nwUserForm"||!e.target.dataset.editId)return;
    e.preventDefault();if(!ensureAdmin())return;const d=Object.fromEntries(new FormData(e.target)),id=Number(e.target.dataset.editId),u=users.find(x=>x.id===id);
    if(u){
      const {password,...rest}=d;Object.assign(u,rest);delete u.password;
      if(password){try{u.salt=newSalt();u.hash=await hashPassword(password,u.salt);}catch{toast("Este navegador no permite guardar contraseñas de forma segura.","error");return;}}
      write(KEY_USERS,users);formsWrap.innerHTML="";render();toast("Usuario actualizado.");
    }
  });
  document.querySelectorAll("form[data-settings]").forEach(f=>{
    const key=f.dataset.settings,stored=read("config_"+key,{});
    Object.entries(stored).forEach(([k,v])=>{const el=f.elements[k];if(el){if(el.type==="checkbox")el.checked=!!v;else el.value=v;}});
    f.addEventListener("submit",e=>{e.preventDefault();if(!ensureAdmin())return;const out={};[...f.elements].forEach(el=>{if(el.name)out[el.name]=el.type==="checkbox"?el.checked:el.value;});write("config_"+key,out);toast("Configuración guardada correctamente.");});
  });
  if(!admin){
    actionBar.hidden=true;
    usersPanel.querySelectorAll("button").forEach(b=>b.disabled=true);
  }
  showTab(0);
});

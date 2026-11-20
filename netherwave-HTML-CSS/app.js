/**
 * Netherwave ERP — capa de interacción de demostración.
 * Persistencia local mediante localStorage. No sustituye una API/BD de producción.
 */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const money = n => new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(Number(n)||0);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const today = () => new Date().toISOString().slice(0,10);
  const dateES = d => d ? new Date(`${d}T00:00:00`).toLocaleDateString("es-ES") : "—";
  const read = (key, fallback) => {
    try { const raw=localStorage.getItem(`nw_${key}`); return raw===null ? fallback : JSON.parse(raw); }
    catch { return fallback; }
  };
  const save = (key, value) => localStorage.setItem(`nw_${key}`, JSON.stringify(value));

  // Región de avisos no intrusivos para confirmar acciones de la interfaz.
  const toastRegion = document.createElement("div");
  toastRegion.className = "nw-toast-region";
  toastRegion.setAttribute("aria-live", "polite");
  toastRegion.setAttribute("aria-relevant", "additions");
  document.body.append(toastRegion);
  const toast = (message, type="success") => {
    const item=document.createElement("div");
    item.className=`nw-toast nw-toast--${type}`;
    const text=document.createElement("span"); text.textContent=message;
    const close=document.createElement("button"); close.type="button"; close.textContent="Cerrar"; close.setAttribute("aria-label","Cerrar notificación");
    close.addEventListener("click",()=>item.remove());
    item.append(text,close); toastRegion.append(item);
    window.setTimeout(()=>item.remove(),4200);
  };

  const defaults = {
    clientes: [
      {id:1,nombre:"Construcciones Guadaíra S.L.",cif:"B87654321",contacto:"Carlos Méndez",email:"carlos@construccionesguadaira.es",telefono:"+34 954 458 901",sector:"Construcción y obra nueva",estado:"Activo"},
      {id:2,nombre:"Promociones Aljarafe S.A.",cif:"A28491029",contacto:"Elena Romero",email:"elena@promocionesaljarafe.es",telefono:"+34 954 112 870",sector:"Promoción inmobiliaria",estado:"Activo"},
      {id:3,nombre:"Reformas Triana S.L.",cif:"B39102948",contacto:"Roberto Gómez",email:"roberto@reformastriana.es",telefono:"+34 955 809 334",sector:"Reformas y rehabilitación",estado:"Activo"}
    ],
    // Materiales de construcción de ejemplo. Precios y stock inventados para la demo.
    // "imagen" es el nombre base de los archivos de assets/img/productos/ (sin tamaño ni extensión).
    productos: [
      {id:1,ref:"MAT-ARI-01",nombre:"Arena gorda",detalle:"Árido para hormigón, a granel",categoria:"Áridos",precio:32,stock:40,imagen:"arena-gorda"},
      {id:2,ref:"MAT-ARI-02",nombre:"Arena fina",detalle:"Árido para mortero y enlucido, a granel",categoria:"Áridos",precio:34,stock:35,imagen:"arena-fina"},
      {id:3,ref:"MAT-ARI-03",nombre:"Zahorra",detalle:"Árido para bases y rellenos, a granel",categoria:"Áridos",precio:24,stock:50,imagen:"zahorra"},
      {id:4,ref:"MAT-ARI-04",nombre:"Albero",detalle:"Tierra de albero, a granel",categoria:"Áridos",precio:28,stock:3,imagen:"albero"},
      {id:5,ref:"MAT-LAD-01",nombre:"Ladrillo tabiquero",detalle:"Ladrillo hueco para tabiquería",categoria:"Ladrillos",precio:0.24,stock:4200,imagen:"ladrillo-tabiquero"},
      {id:6,ref:"MAT-LAD-02",nombre:"Ladrillo perforado",detalle:"Ladrillo perforado para muros",categoria:"Ladrillos",precio:0.31,stock:3600,imagen:"ladrillo-perforado"},
      {id:7,ref:"MAT-LAD-03",nombre:"Ladrillo caravista",detalle:"Ladrillo de cara vista",categoria:"Ladrillos",precio:0.58,stock:1800,imagen:"ladrillo-caravista"},
      {id:8,ref:"MAT-PRE-01",nombre:"Bloque de cemento",detalle:"Bloque de hormigón",categoria:"Prefabricados",precio:1.15,stock:950,imagen:"bloque-cemento"},
      {id:9,ref:"MAT-PRE-02",nombre:"Bovedilla",detalle:"Bovedilla para forjados",categoria:"Prefabricados",precio:1.4,stock:640,imagen:"bovedilla"},
      {id:11,ref:"MAT-PRE-04",nombre:"Celosía",detalle:"Celosía de hormigón",categoria:"Prefabricados",precio:2.8,stock:4,imagen:"celosia"},
      {id:12,ref:"MAT-SAC-01",nombre:"Saco de arena",detalle:"Arena envasada en saco",categoria:"Sacos",precio:2.6,stock:180,imagen:"saco-arena"},
      {id:13,ref:"MAT-SAC-02",nombre:"Saco de cemento",detalle:"Cemento envasado en saco",categoria:"Sacos",precio:4.95,stock:260,imagen:"saco-cemento"},
      {id:14,ref:"MAT-SAC-03",nombre:"Saco de yeso",detalle:"Yeso envasado en saco",categoria:"Sacos",precio:3.9,stock:140,imagen:"saco-yeso"},
      {id:15,ref:"MAT-SAC-04",nombre:"Saco de cemento cola",detalle:"Adhesivo para azulejos",categoria:"Sacos",precio:6.5,stock:95,imagen:"saco-cemento-cola"},
      {id:16,ref:"MAT-SAC-05",nombre:"Saco de mortero",detalle:"Mortero seco envasado",categoria:"Sacos",precio:3.4,stock:150,imagen:"saco-mortero"},
      {id:17,ref:"MAT-SAC-06",nombre:"Saco de escayola",detalle:"Escayola envasada en saco",categoria:"Sacos",precio:4.2,stock:2,imagen:"saco-escayola"},
      {id:18,ref:"MAT-AIS-01",nombre:"Tela asfáltica",detalle:"Rollo impermeabilizante",categoria:"Aislantes",precio:38,stock:22,imagen:"tela-asfaltica"},
      {id:19,ref:"MAT-AIS-02",nombre:"Caucho",detalle:"Lámina de caucho impermeabilizante",categoria:"Aislantes",precio:46,stock:12,imagen:"caucho"},
      {id:20,ref:"MAT-AIS-03",nombre:"Porexpán",detalle:"Plancha de poliestireno expandido",categoria:"Aislantes",precio:5.2,stock:85,imagen:"porexpan"},
      {id:21,ref:"MAT-AIS-04",nombre:"Espuma de polietileno",detalle:"Rollo de espuma aislante",categoria:"Aislantes",precio:14.5,stock:18,imagen:"espuma-polietileno"},
      {id:24,ref:"MAT-FON-01",nombre:"PVC",detalle:"Tubería y accesorios de PVC",categoria:"Material de fontanería",precio:7.8,stock:110,imagen:"pvc"},
      {id:25,ref:"MAT-FON-02",nombre:"Cobre",detalle:"Tubería de cobre",categoria:"Material de fontanería",precio:12.4,stock:60,imagen:"cobre"},
      {id:26,ref:"MAT-FON-03",nombre:"Tubos",detalle:"Tubos para saneamiento",categoria:"Material de fontanería",precio:9.6,stock:75,imagen:"tubos"},
      {id:27,ref:"MAT-FON-04",nombre:"Arqueta",detalle:"Arqueta de registro",categoria:"Material de fontanería",precio:21,stock:1,imagen:"arqueta"},
      {id:28,ref:"MAT-SOL-01",nombre:"Terrazo",detalle:"Baldosa de terrazo",categoria:"Solerías",precio:13.9,stock:320,imagen:"terrazo"},
      {id:29,ref:"MAT-SOL-02",nombre:"Loza de acerado",detalle:"Loseta para aceras",categoria:"Solerías",precio:9.8,stock:410,imagen:"loza-acerado"},
      {id:30,ref:"MAT-SOL-03",nombre:"Chino lavado",detalle:"Pavimento de árido visto",categoria:"Solerías",precio:15.2,stock:150,imagen:"chino-lavado"}
    ],
    facturas: [
      {id:124,numero:"F-2026-00124",cliente:"Construcciones Guadaíra S.L.",fecha:"2026-10-14",vencimiento:"2026-11-14",base:1250,iva:21,estado:"Cobrada",concepto:"Suministro de áridos y cemento"},
      {id:125,numero:"F-2026-00125",cliente:"Promociones Aljarafe S.A.",fecha:"2026-10-18",vencimiento:"2026-11-18",base:2100,iva:21,estado:"Pendiente",concepto:"Ladrillo y prefabricados de obra"},
      {id:126,numero:"F-2026-00126",cliente:"Reformas Triana S.L.",fecha:"2026-09-20",vencimiento:"2026-10-20",base:650,iva:21,estado:"Vencida",concepto:"Material de fontanería y solería"}
    ]
  };
  const db = {};
  Object.keys(defaults).forEach(k => { db[k]=read(k,defaults[k]); if(localStorage.getItem(`nw_${k}`)===null) save(k,db[k]); });
  // Versión 3 de los datos de ejemplo: se sustituyen una sola vez los datos antiguos guardados en este navegador.
  if(read("productos_v",1)<4){db.productos=defaults.productos;save("productos",db.productos);save("productos_v",4);}
  if(read("clientes_v",1)<2){db.clientes=defaults.clientes;save("clientes",db.clientes);save("clientes_v",2);}
  if(read("facturas_v",1)<2){db.facturas=defaults.facturas;save("facturas",db.facturas);save("facturas_v",2);}
  const persist = k => save(k,db[k]);
  const nextId = k => Math.max(0,...db[k].map(x=>Number(x.id)||0))+1;

  // Modal reutilizable para altas, edición y consulta.
  const modal=document.createElement("div");
  modal.id="nwModal"; modal.className="nw-modal"; modal.hidden=true;
  modal.innerHTML='<div class="nw-modal__backdrop" data-close></div><section class="nw-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="nwModalTitle"><header><h2 id="nwModalTitle"></h2><button type="button" class="btn btn--ghost" data-close aria-label="Cerrar">✕</button></header><form id="nwEntityForm"><div class="nw-modal__fields"></div><footer><button type="button" class="btn btn--ghost" data-close>Cancelar</button><button type="submit" class="btn btn--primary" id="nwSave">Guardar</button></footer></form></section>';
  document.body.append(modal);
  let active={type:null,id:null,readonly:false};
  const field=(name,label,type="text",value="",required=true,extra="")=>`<label class="nw-field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${required?"required":""} ${extra}></label>`;
  const select=(name,label,options,value)=>`<label class="nw-field">${label}<select name="${name}" required>${options.map(o=>`<option ${o===value?"selected":""}>${esc(o)}</option>`).join("")}</select></label>`;
  const CATEGORIAS=["Áridos","Ladrillos","Prefabricados","Sacos","Aislantes","Material de fontanería","Solerías"];
  function openModal(type,record=null,readonly=false){
    active={type,id:record?.id??null,readonly};
    const isEdit=!!record;
    const fields=$(".nw-modal__fields",modal);
    let title="",html="";
    if(type==="cliente"){
      title=readonly?"Ficha de cliente":(isEdit?"Editar cliente":"Nuevo cliente");
      html=field("nombre","Razón social / nombre", "text",record?.nombre)+field("cif","CIF / NIF","text",record?.cif)+field("contacto","Persona de contacto","text",record?.contacto)+field("email","Correo electrónico","email",record?.email)+field("telefono","Teléfono","tel",record?.telefono)+field("sector","Sector","text",record?.sector,false)+select("estado","Estado",["Activo","Pendiente","Inactivo"],record?.estado||"Activo");
    } else if(type==="producto"){
      title=readonly?"Ficha de producto":(isEdit?"Editar producto":"Nuevo producto");
      html=field("ref","Referencia","text",record?.ref)+field("nombre","Nombre del producto","text",record?.nombre)+field("detalle","Descripción","text",record?.detalle,false)+select("categoria","Categoría",CATEGORIAS,record?.categoria||CATEGORIAS[0])+field("precio","Precio (€)","number",record?.precio??"",true,'min="0" step="0.01"')+field("stock","Stock disponible","number",record?.stock??0,true,'min="0" step="1"')+field("imagen","Imagen (nombre de archivo, opcional)","text",record?.imagen,false);
    } else if(type==="factura"){
      title=readonly?"Detalle de factura":(isEdit?"Editar factura":"Crear factura");
      const clients=db.clientes.map(c=>c.nombre);
      html=field("numero","Número de factura","text",record?.numero||`F-${new Date().getFullYear()}-${String(nextId("facturas")+123).padStart(5,"0")}`)+select("cliente","Cliente",clients,record?.cliente||clients[0])+field("concepto","Concepto","text",record?.concepto)+field("fecha","Fecha de emisión","date",record?.fecha||today())+field("vencimiento","Fecha de vencimiento","date",record?.vencimiento||today())+field("base","Base imponible (€)","number",record?.base??"",true,'min="0" step="0.01"')+field("iva","IVA (%)","number",record?.iva??21,true,'min="0" max="100" step="1"')+select("estado","Estado",["Pendiente","Cobrada","Vencida"],record?.estado||"Pendiente");
    }
    $("#nwModalTitle",modal).textContent=title;
    fields.innerHTML=html;
    $$("#nwEntityForm input, #nwEntityForm select",modal).forEach(el=>el.disabled=readonly);
    $("#nwSave",modal).hidden=readonly;
    modal.hidden=false;
    const first=$("input,select",fields); if(first&&!readonly) first.focus();
  }
  function closeModal(){modal.hidden=true;}
  $$("[data-close]",modal).forEach(b=>b.addEventListener("click",closeModal));
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)closeModal();});

  // Renderizado de tablas desde el almacenamiento local.
  function renderClientes(){
    const tbody=$("table tbody"); if(!tbody||!location.pathname.endsWith("clientes.html"))return;
    tbody.innerHTML=db.clientes.map(c=>`<tr><td><div class="client"><div><p class="client__name">${esc(c.nombre)}</p><p class="client__sector">${esc(c.sector||"")}</p></div></div></td><td>${esc(c.cif)}</td><td><p class="is-strong">${esc(c.contacto)}</p><p class="muted">${esc(c.email)}</p></td><td>${esc(c.telefono)}</td><td class="is-strong">${money(db.facturas.filter(f=>f.cliente===c.nombre).reduce((a,f)=>a+f.base*(1+f.iva/100),0))}</td><td><span class="badge ${c.estado==="Activo"?"badge--success":"badge--warning"}">${esc(c.estado)}</span></td><td><div class="table__actions"><button class="btn btn--ghost" data-view="cliente" data-id="${c.id}">Ver</button><button class="btn btn--ghost" data-edit="cliente" data-id="${c.id}">Editar</button><button class="btn btn--danger" data-delete="cliente" data-id="${c.id}">Eliminar</button></div></td></tr>`).join("")||'<tr><td colspan="7">No hay clientes registrados.</td></tr>';
    const sub=$(".page__subtitle"); if(sub)sub.textContent=`${db.clientes.length} clientes registrados | Directorio B2B`;
  }
  // Miniatura del producto: AVIF, WebP y JPG, a 40 px (1x) y 80 px (2x). Sin imagen se muestra el hueco con el icono.
  const thumb=p=>{
    if(!p.imagen)return '<span class="product__thumb product__thumb--empty" aria-hidden="true"></span>';
    const b=`../assets/img/productos/${encodeURIComponent(p.imagen)}`;
    return `<span class="product__thumb"><picture><source type="image/avif" srcset="${b}-40.avif 1x, ${b}-80.avif 2x"><source type="image/webp" srcset="${b}-40.webp 1x, ${b}-80.webp 2x"><img src="${b}-40.jpg" srcset="${b}-40.jpg 1x, ${b}-80.jpg 2x" alt="" width="40" height="40" loading="lazy" decoding="async"></picture></span>`;
  };
  // Si el archivo de imagen todavía no existe, se deja el hueco con el icono.
  document.addEventListener("error",e=>{const t=e.target;if(t instanceof HTMLImageElement&&t.closest(".product__thumb")){const c=t.closest(".product__thumb");c.classList.add("product__thumb--empty");c.setAttribute("aria-hidden","true");c.innerHTML="";}},true);
  function renderProductos(){
    if(!location.pathname.endsWith("productos.html"))return;
    const tbody=$("table tbody"); if(!tbody)return;
    const stats=$$(".stats .stat");
    if(stats.length>=4){
      stats[0].querySelector(".stat__value").innerHTML=`${db.productos.length} <span class="stat__unit">SKUs registrados</span>`;
      stats[1].querySelector(".stat__value").innerHTML=`${db.productos.filter(p=>p.stock>0&&p.stock<5).length} <span class="stat__unit">productos</span>`;
      stats[2].querySelector(".stat__value").innerHTML=money(db.productos.reduce((a,p)=>a+p.precio*p.stock,0));
    }
    tbody.innerHTML=db.productos.map(p=>`<tr><td class="is-primary is-strong">${esc(p.ref)}</td><td><div class="product">${thumb(p)}<div><p class="product__name">${esc(p.nombre)}</p><p class="product__specs">${esc(p.detalle||"")}</p></div></div></td><td><span class="tag">${esc(p.categoria)}</span></td><td class="is-strong">${money(p.precio)}</td><td class="${p.stock>0&&p.stock<5?"is-danger":"is-strong"}">${p.stock===0&&p.categoria==="Licencias"?"Digital":`${p.stock} uds`}</td><td><div class="table__actions"><button class="btn btn--ghost" data-edit="producto" data-id="${p.id}">Editar</button><button class="btn btn--danger" data-delete="producto" data-id="${p.id}">Eliminar</button></div></td></tr>`).join("")||'<tr><td colspan="6">No hay productos registrados.</td></tr>';
  }
  function total(f){return Number(f.base)*(1+Number(f.iva)/100);}
  function renderFacturas(){
    if(!location.pathname.endsWith("facturas.html"))return;
    const tbody=$("table tbody"); if(!tbody)return;
    tbody.innerHTML=db.facturas.map(f=>`<tr class="${f.estado==="Vencida"?"is-danger-row":""}"><td><input type="checkbox" data-select-invoice="${f.id}"></td><td class="is-primary is-strong">#${esc(f.numero)}</td><td class="is-strong">${esc(f.cliente)}</td><td>${dateES(f.fecha)}</td><td>${dateES(f.vencimiento)}</td><td>${money(f.base)}</td><td>${money(f.base*f.iva/100)}</td><td class="is-strong">${money(total(f))}</td><td><span class="badge ${f.estado==="Cobrada"?"badge--success":f.estado==="Vencida"?"badge--danger":"badge--warning"}">${esc(f.estado)}</span></td><td><div class="table__actions"><button class="btn btn--ghost" data-view="factura" data-id="${f.id}">Ver</button><button class="btn btn--ghost" data-edit="factura" data-id="${f.id}">Editar</button><button class="btn btn--danger" data-delete="factura" data-id="${f.id}">Eliminar</button></div></td></tr>`).join("")||'<tr><td colspan="10">No hay facturas registradas.</td></tr>';
  }
  function render(){renderClientes();renderProductos();renderFacturas();renderDashboard();}
  function renderDashboard(){
    if(!location.pathname.endsWith("index.html")&&!location.pathname.endsWith("/"))return;
    const stats=$$(".stats .stat");
    if(stats.length>=4){
      stats[0].querySelector(".stat__value").textContent=money(db.facturas.filter(f=>f.estado==="Cobrada").reduce((a,f)=>a+total(f),0));
      stats[1].querySelector(".stat__value").textContent=db.clientes.length;
      stats[2].querySelector(".stat__value").textContent=db.productos.filter(p=>p.stock>0&&p.stock<5).length;
      stats[3].querySelector(".stat__value").textContent=db.facturas.filter(f=>f.estado!=="Cobrada").length;
    }
    // Resumen de inventario del panel: se calcula con los productos guardados.
    const inv=$$(".dashboard__overview .overview-card").find(c=>c.querySelector(".category-breakdown"));
    if(inv){
      const ps=db.productos,bajo=p=>p.stock>0&&p.stock<5,num=n=>new Intl.NumberFormat("es-ES").format(n);
      const kpis=$$(".overview-kpis strong",inv);
      if(kpis.length>=3){kpis[0].textContent=ps.length;kpis[1].textContent=num(ps.reduce((a,p)=>a+(Number(p.stock)||0),0));kpis[2].textContent=ps.filter(bajo).length;}
      const corto={"Herramientas de albañilería":"Herramientas","Material de fontanería":"Fontanería"};
      const cats={};ps.forEach(p=>cats[p.categoria]=(cats[p.categoria]||0)+1);
      const filas=Object.entries(cats).sort((a,b)=>b[1]-a[1]),max=Math.max(1,...filas.map(f=>f[1]));
      $(".category-breakdown",inv).innerHTML=filas.map(([c,n])=>`<div class="category-breakdown__row"><span>${esc(corto[c]||c)}</span><div class="category-breakdown__track"><i style="--category-width:${(n/max*100).toFixed(2)}%"></i></div><strong>${n}</strong></div>`).join("");
      const lista=$(".overview-list",inv);
      if(lista)lista.innerHTML=[...ps].sort((a,b)=>a.stock-b.stock).slice(0,4).map(p=>`<div class="overview-list__item"><span class="overview-list__dot${bajo(p)?" overview-list__dot--warning":""}"></span><span><strong>${esc(p.nombre)}</strong><small>${esc(p.ref)} · ${bajo(p)?"Stock bajo":p.stock===0?"Sin stock":"Disponibilidad correcta"}</small></span><b>${num(p.stock)} uds.</b></div>`).join("");
    }
    // Cartera de clientes del panel: total y ranking calculados con los clientes y facturas guardados.
    const cart=$$(".dashboard__overview .overview-card").find(c=>c.querySelector(".client-ranking"));
    if(cart){
      const tot=$(".client-summary__total strong",cart);
      if(tot)tot.textContent=db.clientes.filter(c=>c.estado==="Activo").length;
      const fact={};db.facturas.forEach(f=>fact[f.cliente]=(fact[f.cliente]||0)+total(f));
      const ini=n=>String(n).split(/\s+/).map(w=>w[0]).filter(ch=>/[A-ZÁÉÍÓÚÑ]/.test(ch)).slice(0,2).join("")||String(n).slice(0,2).toUpperCase();
      $(".client-ranking",cart).innerHTML=[...db.clientes].sort((a,b)=>(fact[b.nombre]||0)-(fact[a.nombre]||0)).slice(0,3).map(c=>`<div class="client-ranking__item"><span class="client-ranking__avatar">${esc(ini(c.nombre))}</span><span><strong>${esc(c.nombre)}</strong><small>${esc(c.sector||"")}</small></span><b>${money(fact[c.nombre]||0)}</b></div>`).join("");
    }
    // Tabla "Facturas y Solicitudes Recientes": las tres facturas más recientes guardadas.
    const tb=$("table tbody");
    if(tb)tb.innerHTML=[...db.facturas].sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))).slice(0,3).map(f=>`<tr><td class="is-primary is-strong">#${esc(f.numero)}</td><td class="is-strong">${esc(f.cliente)}</td><td>${esc(f.concepto)}</td><td>${dateES(f.fecha)}</td><td class="is-strong">${money(total(f))}</td><td><span class="badge ${f.estado==="Cobrada"?"badge--success":f.estado==="Vencida"?"badge--danger":"badge--warning"}">${esc(f.estado)}</span></td></tr>`).join("");
  }
  render();

  // Altas desde botones y edición/consulta/eliminación mediante delegación.
  $$("[data-create]").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.create)));
  const oldNewClient=$("#btnAbrirModalCliente");
  if(oldNewClient)oldNewClient.addEventListener("click",()=>openModal("cliente"));
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-edit],[data-view],[data-delete]");
    if(!b)return;
    const type=b.dataset.edit||b.dataset.view||b.dataset.delete;
    const id=Number(b.dataset.id);
    const key=type==="cliente"?"clientes":type==="producto"?"productos":"facturas";
    const record=db[key].find(x=>x.id===id);
    if(!record)return;
    if(b.dataset.view){openModal(type,record,true);return;}
    if(b.dataset.edit){openModal(type,record,false);return;}
    const label=type==="cliente"?record.nombre:type==="producto"?record.nombre:record.numero;
    if(!confirm(`¿Seguro que quieres eliminar ${label}? Esta acción no se puede deshacer.`))return;
    if(type==="cliente"&&db.facturas.some(f=>f.cliente===record.nombre)){
      if(!confirm("Este cliente tiene facturas asociadas. Si lo eliminas, las facturas conservarán el nombre del cliente. ¿Continuar?"))return;
    }
    db[key]=db[key].filter(x=>x.id!==id);persist(key);render();
    toast(`${label} eliminado correctamente.`);
  });

  $("#nwEntityForm").addEventListener("submit",e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.currentTarget).entries());
    const type=active.type,key=type==="cliente"?"clientes":type==="producto"?"productos":"facturas";
    if(type==="producto"){data.precio=Number(data.precio);data.stock=Number(data.stock);}
    if(type==="factura"){data.base=Number(data.base);data.iva=Number(data.iva);}
    if(active.id!==null){
      const i=db[key].findIndex(x=>x.id===active.id); if(i>=0)db[key][i]={...db[key][i],...data};
    } else db[key].push({id:nextId(key),...data});
    persist(key);closeModal();render();
    toast(type==="cliente"?"Cliente guardado correctamente.":type==="producto"?"Producto guardado correctamente.":"Factura guardada correctamente.");
  });

  // Exportación CSV con BOM para Excel.
  $$("[data-export]").forEach(b=>b.addEventListener("click",()=>{
    const key=b.dataset.export,rows=db[key];
    if(!rows.length){alert("No hay datos para exportar.");return;}
    const headers=Object.keys(rows[0]);
    const csv=[headers.join(";"),...rows.map(r=>headers.map(h=>`"${String(r[h]??"").replace(/"/g,'""')}"`).join(";"))].join("\r\n");
    const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`netherwave-${key}.csv`;a.click();URL.revokeObjectURL(a.href);
    toast(`Exportación de ${key} preparada.`);
  }));

  // Filtros rápidos para listados.
  const search=document.createElement("input");
  if(location.pathname.endsWith("clientes.html")||location.pathname.endsWith("productos.html")||location.pathname.endsWith("facturas.html")){
    search.className="field__input nw-search";search.placeholder="Buscar en el listado...";
    const table=$("table"); if(table?.parentElement) table.parentElement.insertAdjacentElement("beforebegin",search);
    search.addEventListener("input",()=>$$("table tbody tr").forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(search.value.toLowerCase())));
  }

  // Login: nombre de usuario local y toggle de contraseña.
  const toggle=$("#togglePassword"),password=$("#passwordInput");
  if(toggle&&password)toggle.addEventListener("click",()=>password.type=password.type==="password"?"text":"password");
  const name=localStorage.getItem("nombreUsuario");
  if(name)$$("[data-nombre-usuario]").forEach(el=>el.textContent=name);

  // Configuración: guardar preferencias de empresa en este navegador.
  if(location.pathname.endsWith("configuracion.html")){
    const forms=$$("form");
    const configForm=forms.find(f=>f.querySelector("#nombreFiscal"));
    const prefsForm=forms.find(f=>f.classList.contains("options"));
    const stored=read("config",null);
    if(stored&&configForm)Object.entries(stored.fields||{}).forEach(([k,v])=>{const el=configForm.elements[k];if(el)el.value=v;});
    if(stored&&prefsForm)(stored.prefs||[]).forEach((v,i)=>{if(prefsForm.elements[i])prefsForm.elements[i].checked=v;});
    const saveBtn=document.createElement("button");saveBtn.type="button";saveBtn.className="btn btn--primary";saveBtn.textContent="Guardar cambios";
    $(".config__cols")?.insertAdjacentElement("afterend",saveBtn);
    saveBtn.addEventListener("click",()=>{
      const fields={};if(configForm)new FormData(configForm).forEach((v,k)=>fields[k]=v);
      const prefs=prefsForm?[...prefsForm.querySelectorAll('input[type="checkbox"]')].map(x=>x.checked):[];
      save("config",{fields,prefs});alert("Configuración guardada en este navegador.");
    });
  }

  // Cerrar modal antiguo del alta de cliente si permanece en el HTML.
  $("#btnCerrarModalCliente")?.addEventListener("click",()=>{const m=$("#modalNuevoCliente");if(m)m.hidden=true;});
  $("#btnCancelarModalCliente")?.addEventListener("click",()=>{const m=$("#modalNuevoCliente");if(m)m.hidden=true;});

  // Preferencia persistente de movimiento reducido (además de prefers-reduced-motion).
  const motionToggle=$("#motionToggle");
  const motionKey="nw_reduce_motion";
  const systemReduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const applyMotionPreference=(reduced)=>{
    document.documentElement.classList.toggle("nw-reduce-motion",reduced);
    if(motionToggle){motionToggle.setAttribute("aria-pressed",String(reduced));motionToggle.textContent=reduced?"Activar animaciones":"Reducir animaciones";}
    const preview=$("#nwMediaPreview");
    if(reduced&&preview){preview.pause();preview.currentTime=0;}
  };
  const storedMotion=localStorage.getItem(motionKey);
  applyMotionPreference(storedMotion===null?systemReduced.matches:storedMotion==="true");
  motionToggle?.addEventListener("click",()=>{
    const next=!document.documentElement.classList.contains("nw-reduce-motion");
    localStorage.setItem(motionKey,String(next));applyMotionPreference(next);
    toast(next?"Se han reducido las animaciones.":"Se han activado las animaciones.");
  });
  systemReduced.addEventListener?.("change",e=>{
    if(localStorage.getItem(motionKey)===null)applyMotionPreference(e.matches);
  });

  // Reproductor multimedia con controles propios, teclado nativo y estados accesibles.
  const media=$("#nwMediaPreview"),play=$("#nwMediaPlay"),mute=$("#nwMediaMute"),volume=$("#nwMediaVolume"),seek=$("#nwMediaSeek"),time=$("#nwMediaTime");
  const formatTime=value=>{if(!Number.isFinite(value))return "0:00";const m=Math.floor(value/60),s=Math.floor(value%60);return `${m}:${String(s).padStart(2,"0")}`;};
  const updateMedia=()=>{
    if(!media)return;
    if(play){play.textContent=media.paused?"Reproducir":"Pausar";play.setAttribute("aria-label",media.paused?"Reproducir vídeo":"Pausar vídeo");}
    if(mute){mute.textContent=media.muted?"Activar sonido":"Silenciar";mute.setAttribute("aria-pressed",String(media.muted));}
    if(time)time.textContent=`${formatTime(media.currentTime)} / ${formatTime(media.duration)}`;
    if(seek&&Number.isFinite(media.duration)&&media.duration>0)seek.value=String(media.currentTime/media.duration*100);
  };
  play?.addEventListener("click",()=>{
    if(!media)return;
    if(media.paused)media.play().catch(()=>toast("No se ha podido reproducir el vídeo en este navegador.","error"));
    else media.pause();
  });
  mute?.addEventListener("click",()=>{if(media){media.muted=!media.muted;updateMedia();}});
  volume?.addEventListener("input",()=>{if(media){media.volume=Number(volume.value);if(media.volume>0)media.muted=false;updateMedia();}});
  seek?.addEventListener("input",()=>{if(media&&Number.isFinite(media.duration))media.currentTime=media.duration*(Number(seek.value)/100);});
  ["play","pause","timeupdate","loadedmetadata","volumechange","ended"].forEach(event=>media?.addEventListener(event,updateMedia));
  if(media){media.volume=.7;media.muted=true;updateMedia();}

  // Sonido ambiental (OGG/MP3): sigue al vídeo en reproducción, pausa, posición, volumen y silencio.
  const sound=$("#nwMediaAudio");
  if(media&&sound){
    const driftOk=()=>Math.abs(sound.currentTime-media.currentTime)<=.3;
    const syncSound=()=>{sound.muted=media.muted;sound.volume=media.volume;if(!driftOk())sound.currentTime=media.currentTime;};
    media.addEventListener("play",()=>{syncSound();sound.play().catch(()=>{});});
    media.addEventListener("pause",()=>sound.pause());
    media.addEventListener("ended",()=>{sound.pause();sound.currentTime=0;});
    media.addEventListener("seeked",syncSound);
    media.addEventListener("volumechange",syncSound);
    media.addEventListener("timeupdate",()=>{if(!media.paused&&!driftOk())sound.currentTime=media.currentTime;});
    syncSound();
  }

  // Animación de entrada al navegar entre páginas internas, con fallback de movimiento reducido.
  const loader=document.createElement("div");
  loader.className="nw-page-loader";
  loader.innerHTML='<div class="nw-page-loader__inner"><span class="nw-page-loader__mark" aria-hidden="true"></span><span>Cargando Netherwave…</span></div>';
  loader.setAttribute("role","status");loader.setAttribute("aria-live","polite");
  document.body.append(loader);
  document.addEventListener("click",event=>{
    const link=event.target.closest("a[href]");
    if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const href=link.getAttribute("href");
    if(!href||href.startsWith("#")||href.startsWith("mailto:")||href.startsWith("tel:")||link.target==="_blank"||link.hasAttribute("download"))return;
    let destination;
    try{destination=new URL(href,location.href);}catch{return;}
    if(destination.origin!==location.origin||!/\.(html?)$/i.test(destination.pathname)||destination.pathname===location.pathname)return;
    if(document.documentElement.classList.contains("nw-reduce-motion"))return;
    event.preventDefault();loader.classList.add("is-visible");
    window.setTimeout(()=>location.href=destination.href,160);
  });

  // Entrada escalonada para los paneles del dashboard sin alterar su contenido.
  if(location.pathname.endsWith("index.html")||location.pathname.endsWith("/")){
    $$(".dashboard__cols > .panel, .dashboard__overview > .panel, .nw-media-panel").forEach((panel,i)=>{
      panel.style.animation=`nw-card-enter .48s cubic-bezier(.2,.75,.25,1) ${Math.min(i*65,260)}ms both`;
    });
  }
});

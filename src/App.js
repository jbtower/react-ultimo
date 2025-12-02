import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, CheckCircle, Circle, Home, CreditCard, Zap, DollarSign, X, AlertCircle, Calendar, Wallet, Pencil, Repeat, Layers, PieChart, FileText, Percent, Camera, Eye, TrendingUp, Sparkles, Smile, Download, Upload, Settings, Smartphone, Clock } from 'lucide-react';

export default function App() {
  
  // --- Inyección de estilos automática ---
  useEffect(() => {
    if (!document.getElementById('tailwind-script')) {
      const script = document.createElement('script');
      script.src = "https://cdn.tailwindcss.com";
      script.id = 'tailwind-script';
      document.head.appendChild(script);
    }
  }, []);

  // --- Configuración de Fechas ---
  const hoy = new Date();
  const anioActual = hoy.getFullYear();
  const mesActual = hoy.getMonth(); 

  const [mesSeleccionado, setMesSeleccionado] = useState(mesActual);
  const [anioSeleccionado, setAnioSeleccionado] = useState(anioActual);

  const mesesDelAnio = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const fechaEjemplo = (mes, dia) => `${anioActual}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

  // --- MOTIVACIÓN ---
  const getFraseMotivacional = (porcPagado, saldo) => {
    if (saldo < 0) return { texto: "¡Cuidado! Gastos > Ingresos 🚨", color: "bg-red-100 text-red-700" };
    if (porcPagado === 100) return { texto: "¡Mes completado! 🎉", color: "bg-green-100 text-green-700" };
    if (porcPagado > 75) return { texto: "¡Falta poco! 💪", color: "bg-blue-100 text-blue-700" };
    return { texto: "Controla tu dinero ✨", color: "bg-gray-100 text-gray-600" };
  };

  // --- ESTADO PRINCIPAL ---
  const [pagos, setPagos] = useState(() => {
    const guardados = localStorage.getItem('mis_finanzas_v11_gastos'); 
    return guardados ? JSON.parse(guardados) : [
      { id: 1, groupId: 'g1', concepto: 'Alquiler Depto', monto: 2500000, fecha: fechaEjemplo(mesActual, 5), categoria: 'vivienda', estado: 'pendiente' },
      { id: 2, concepto: 'ANDE', monto: 0, fecha: fechaEjemplo(mesActual, 10), categoria: 'servicios', estado: 'pendiente' }
    ];
  });

  const [ingresos, setIngresos] = useState(() => {
    const guardados = localStorage.getItem('mis_finanzas_v11_ingresos');
    return guardados ? JSON.parse(guardados) : [
      { id: 101, concepto: 'Salario', monto: 5000000, fecha: fechaEjemplo(mesActual, 1) }
    ];
  });

  // Nuevo estado para saber cuándo fue el último backup
  const [ultimoBackup, setUltimoBackup] = useState(() => {
    return localStorage.getItem('mis_finanzas_ultimo_backup') || 'Nunca';
  });

  // UI States
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalPago, setModalPago] = useState(null);
  const [modalImagen, setModalImagen] = useState(null);
  const [modalMenu, setModalMenu] = useState(false);
  const [vistaCategorias, setVistaCategorias] = useState(false);
  
  const [tipoOperacion, setTipoOperacion] = useState('gasto');
  const [filtro, setFiltro] = useState('todos');
  
  // Formularios
  const [formulario, setFormulario] = useState({ 
    id: null, groupId: null, concepto: '', monto: '', fecha: '', categoria: 'otros', 
    repetir: false, repetirMonto: true, modoEdicion: 'solo_este', 
    pagoMinimo: '', deudaCuotas: '', lineaCredito: '', interes: '' 
  });
  const [datosPago, setDatosPago] = useState({ fechaReal: '', metodo: '', comprobante: '', imagen: null });
  const fileInputRef = useRef(null);
  const backupInputRef = useRef(null);

  // --- PERSISTENCIA LOCAL ---
  useEffect(() => { localStorage.setItem('mis_finanzas_v11_gastos', JSON.stringify(pagos)); }, [pagos]);
  useEffect(() => { localStorage.setItem('mis_finanzas_v11_ingresos', JSON.stringify(ingresos)); }, [ingresos]);
  useEffect(() => { localStorage.setItem('mis_finanzas_ultimo_backup', ultimoBackup); }, [ultimoBackup]);

  // --- BACKUP ---
  const exportarDatos = () => {
    const fechaActual = new Date();
    const datos = { gastos: pagos, ingresos: ingresos, version: 'v11', fecha: fechaActual.toISOString() };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(datos));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `finanzas_backup_${fechaActual.toLocaleDateString('es-PY').replace(/\//g,'-')}.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click(); dlAnchor.remove(); 
    
    // Actualizar fecha de backup
    setUltimoBackup(fechaActual.toLocaleString('es-PY'));
    // setModalMenu(false); // No cerrar para que vea que se guardó
  };

  const importarDatos = (e) => {
    const file = e.target.files[0];
    if(file) {
       const r = new FileReader();
       r.onload = (ev) => {
         try {
           const d = JSON.parse(ev.target.result);
           if(d.gastos && d.ingresos && confirm("⚠️ Se reemplazarán los datos actuales con la copia de seguridad. ¿Continuar?")) {
             setPagos(d.gastos); 
             setIngresos(d.ingresos); 
             setUltimoBackup("Restaurado ahora");
             alert("¡Datos restaurados con éxito!");
           }
         } catch(err) { alert("Archivo inválido"); }
         setModalMenu(false);
       };
       r.readAsText(file);
    }
  };

  // --- LÓGICA DE DATOS ---
  const filtrarPorFecha = (items) => items.filter(item => {
    const fechaP = new Date(item.fecha + 'T00:00:00');
    return fechaP.getMonth() === mesSeleccionado && fechaP.getFullYear() === anioSeleccionado;
  });

  const pagosMes = filtrarPorFecha(pagos);
  const ingresosMes = filtrarPorFecha(ingresos);
  
  const listaVisualizar = pagosMes.filter(p => {
    if (filtro === 'pendientes') return p.estado === 'pendiente';
    if (filtro === 'pagados') return p.estado === 'pagado';
    return true;
  }).sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  const totalGastos = pagosMes.reduce((acc, i) => acc + (parseFloat(i.monto)||0), 0);
  const totalPagado = pagosMes.filter(p => p.estado === 'pagado').reduce((acc, i) => acc + (parseFloat(i.monto)||0), 0);
  const totalIngresos = ingresosMes.reduce((acc, i) => acc + (parseFloat(i.monto)||0), 0);
  const porcentaje = totalGastos === 0 ? 0 : Math.round((totalPagado / totalGastos) * 100);
  const saldoProyectado = totalIngresos - totalGastos;
  const saldoDisponible = totalIngresos - totalPagado;
  const motivacion = getFraseMotivacional(porcentaje, saldoProyectado);
  const totalIntereses = pagosMes.filter(p => p.categoria === 'tarjeta').reduce((acc, i) => acc + (parseFloat(i.interes)||0), 0);

  const formatGs = (v) => new Intl.NumberFormat('es-PY').format(v);

  // --- CRUD ---
  const guardarOperacion = () => {
    if(!formulario.concepto) return;
    const base = { concepto: formulario.concepto, monto: parseFloat(formulario.monto || 0), fecha: formulario.fecha };
    
    // Preparar objeto
    const isIngreso = tipoOperacion === 'ingreso';
    const extra = isIngreso ? {} : { 
       categoria: formulario.categoria, estado: 'pendiente', 
       pagoMinimo: parseFloat(formulario.pagoMinimo||0), deudaCuotas: parseFloat(formulario.deudaCuotas||0), 
       lineaCredito: parseFloat(formulario.lineaCredito||0), interes: parseFloat(formulario.interes||0) 
    };

    let itemsAGuardar = [];
    if(formulario.repetir && !formulario.id) {
       const gid = `${tipoOperacion}-${Date.now()}`;
       const fBase = new Date(formulario.fecha+'T00:00:00');
       // Repetir hasta diciembre
       for(let m = fBase.getMonth(); m <= 11; m++) {
         const fStr = `${fBase.getFullYear()}-${String(m+1).padStart(2,'0')}-${String(fBase.getDate()).padStart(2,'0')}`;
         // Lógica Monto Variable: Si es el primer mes O repetirMonto es true, usa el monto. Si no, 0.
         const mFinal = (m === fBase.getMonth() || formulario.repetirMonto) ? base.monto : 0;
         itemsAGuardar.push({ ...base, ...extra, fecha: fStr, monto: mFinal, groupId: gid, id: Date.now() + m });
       }
    } else {
       itemsAGuardar.push({ ...base, ...extra, id: formulario.id || Date.now() });
    }

    const setList = isIngreso ? setIngresos : setPagos;
    const list = isIngreso ? ingresos : pagos;

    if (formulario.id) { // Editar
       if (formulario.groupId && formulario.modoEdicion === 'todos_futuros') {
          const fOrig = new Date(formulario.fecha+'T00:00:00');
          setList(list.map(i => (i.groupId === formulario.groupId && new Date(i.fecha+'T00:00:00') >= fOrig) ? { ...i, ...base, ...extra, fecha: i.fecha } : i));
       } else {
          setList(list.map(i => i.id === formulario.id ? { ...i, ...base, ...extra } : i));
       }
    } else { // Nuevo
       setList([...list, ...itemsAGuardar]);
    }
    setModalAbierto(false);
  };

  const borrarItem = (id, tipo) => {
    if(!confirm('¿Borrar?')) return;
    if(tipo==='ingreso') setIngresos(ingresos.filter(i => i.id !== id));
    else setPagos(pagos.filter(p => p.id !== id));
  };

  const iniciarPago = (pago) => {
    if(pago.estado === 'pagado') {
        setPagos(pagos.map(p => p.id === pago.id ? { ...p, estado: 'pendiente', fechaPago: null, metodoPago: null, comprobante: null, comprobanteImg: null } : p));
    } else {
        setModalPago(pago.id);
        const today = new Date().toISOString().split('T')[0];
        setDatosPago({ fechaReal: today, metodo: '', comprobante: '', imagen: null });
    }
  };

  const confirmarPago = () => {
    setPagos(pagos.map(p => p.id === modalPago ? { 
      ...p, estado: 'pagado', fechaPago: datosPago.fechaReal, 
      metodoPago: datosPago.metodo || 'Efectivo', 
      comprobante: datosPago.comprobante || null, 
      comprobanteImg: datosPago.imagen || null
    } : p));
    setModalPago(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const MAX_WIDTH = 800;
          let width = img.width; let height = img.height;
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
          canvas.width = width; canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          setDatosPago(prev => ({ ...prev, imagen: canvas.toDataURL('image/jpeg', 0.6) }));
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const getIcono = (c) => {
      if(c==='vivienda') return <Home size={18} className="text-blue-500"/>;
      if(c==='tarjeta') return <CreditCard size={18} className="text-purple-500"/>;
      if(c==='servicios') return <Zap size={18} className="text-yellow-500"/>;
      return <DollarSign size={18} className="text-green-500"/>;
  };

  const getEstadoInfo = (p) => {
     if(p.estado==='pagado') return {bg:'bg-gray-50', text:'text-gray-400', lbl:'Pagado'};
     const diff = Math.ceil((new Date(p.fecha+'T00:00:00') - new Date().setHours(0,0,0,0)) / 86400000);
     if(diff<0) return {bg:'bg-red-50', text:'text-red-700', lbl:`Venció ${Math.abs(diff)}d`};
     if(diff<=3) return {bg:'bg-yellow-50', text:'text-yellow-700', lbl:`Vence ${diff}d`};
     return {bg:'bg-green-50', text:'text-green-700', lbl:'En fecha'};
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-gray-50 pb-24 font-sans text-gray-900">
       {/* HEADER */}
       <div className="bg-white sticky top-0 z-20 border-b border-gray-100 shadow-sm">
          <div className={`px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 ${motivacion.color}`}>
             <Sparkles size={14} /> {motivacion.texto}
          </div>
          <div className="p-4 pt-3">
             <div className="flex justify-between items-center mb-3">
               <div className="flex items-center gap-2">
                 <button onClick={()=>setModalMenu(true)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 shadow-sm transition-colors"><Settings size={18} className="text-gray-600"/></button>
                 {/* Input de Año Restaurado */}
                 <div className="flex items-center bg-gray-50 rounded-lg px-2 py-1 border border-gray-100">
                    <span className="text-gray-400 text-[10px] font-bold uppercase mr-1">Año</span>
                    <input 
                      type="number" 
                      value={anioSeleccionado} 
                      onChange={(e) => setAnioSeleccionado(Number(e.target.value))} 
                      className="w-12 bg-transparent text-lg font-bold text-gray-800 outline-none" 
                    />
                 </div>
               </div>
               <div className="text-right"><div className="text-[10px] text-gray-400 font-bold uppercase">Proyectado</div><div className={`font-bold ${saldoProyectado>=0?'text-green-600':'text-red-500'}`}>Gs. {formatGs(saldoProyectado)}</div></div>
             </div>
             <div className="flex overflow-x-auto gap-2 no-scrollbar pb-1">
                {mesesDelAnio.map((m,i) => <button key={i} onClick={()=>setMesSeleccionado(i)} className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${mesSeleccionado===i?'bg-gray-900 text-white shadow-md':'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>{m}</button>)}
             </div>
          </div>
       </div>

       <div className="p-4 space-y-5">
          {/* BILLETERA */}
          {!vistaCategorias && <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 text-white shadow-xl relative overflow-hidden transition-all hover:scale-[1.01]">
             <Wallet className="absolute top-0 right-0 p-4 opacity-10" size={100}/>
             <div className="relative z-10 flex justify-between items-start">
               <div><div className="text-gray-400 text-xs font-bold uppercase mb-1">Disponible</div><h2 className="text-3xl font-black">Gs. {formatGs(saldoDisponible)}</h2></div>
               <button onClick={()=>{setTipoOperacion('ingreso'); setFormulario({id:null, concepto:'', monto:'', fecha:fechaEjemplo(mesSeleccionado, 1), repetir:false, repetirMonto:true}); setModalAbierto(true)}} className="bg-white/10 p-2 rounded-lg backdrop-blur-sm hover:bg-white/20 transition-colors"><Plus/></button>
             </div>
             <div className="mt-4 space-y-2 relative z-10">
               {ingresosMes.map(i => (
                 <div key={i.id} className="flex justify-between items-center text-sm bg-white/5 p-2 rounded border border-white/5">
                   <div className="flex gap-2 items-center"><div className="w-1 h-6 bg-green-500 rounded-full"/><div><div className="flex items-center gap-1 font-semibold">{i.concepto} {i.groupId && <Repeat size={10} className="text-gray-400"/>}</div></div></div>
                   <div className="flex gap-2 items-center text-green-400 font-bold">+{formatGs(i.monto)} <button onClick={()=>{setTipoOperacion('ingreso'); setFormulario(i); setModalAbierto(true)}}><Pencil size={12} className="text-gray-400 hover:text-white"/></button><button onClick={()=>borrarItem(i.id,'ingreso')}><Trash2 size={12} className="text-gray-400 hover:text-red-400"/></button></div>
                 </div>
               ))}
             </div>
          </div>}

          {/* GASTOS */}
          <div>
            <div className="flex justify-between items-end mb-2">
               <h3 className="font-bold flex gap-2 items-center text-gray-800"><Layers size={18}/> Gastos</h3>
               <div className="text-xs text-gray-500">Pagado: <span className="text-blue-600 font-bold">{porcentaje}%</span></div>
            </div>
            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden mb-4"><div className={`h-full rounded-full transition-all duration-500 ${porcentaje===100?'bg-green-500':'bg-blue-600'}`} style={{width:`${porcentaje}%`}}></div></div>
            {totalIntereses > 0 && <div className="bg-red-50 border border-red-100 p-3 rounded-xl flex justify-between items-center mb-4 text-xs"><div className="flex items-center gap-2 text-red-700 font-bold uppercase"><Percent size={14}/> Intereses</div><span className="font-bold text-red-800">Gs. {formatGs(totalIntereses)}</span></div>}
            
            {!vistaCategorias && <div className="flex gap-2 mb-4">
               <div className="flex gap-2 flex-1 overflow-x-auto no-scrollbar">
                  {['todos','pendientes','pagados'].map(f=><button key={f} onClick={()=>setFiltro(f)} className={`px-3 py-1 text-[10px] font-bold uppercase rounded transition-colors ${filtro===f?'bg-blue-100 text-blue-700':'bg-white border text-gray-400 hover:bg-gray-50'}`}>{f}</button>)}
               </div>
               <button onClick={()=>setVistaCategorias(true)} className="bg-white border p-1.5 rounded text-gray-500 hover:bg-gray-50 shadow-sm"><PieChart size={20}/></button>
            </div>}

            {vistaCategorias ? (
               <div className="space-y-3 animate-in slide-in-from-right-4 fade-in">
                 {['vivienda','tarjeta','servicios','otros'].map(c => {
                    const t = filtrarPorFecha(pagos).filter(p=>p.categoria===c).reduce((a,b)=>a+(parseFloat(b.monto)||0),0);
                    if(t===0) return null;
                    return <div key={c} className="bg-white p-4 rounded-xl border flex justify-between shadow-sm"><div className="flex gap-2 items-center"><div className="p-2 bg-gray-50 rounded-lg">{getIcono(c)}</div><span className="capitalize font-bold text-gray-700">{c}</span></div><span className="font-bold">Gs. {formatGs(t)}</span></div>
                 })}
                 <button onClick={()=>setVistaCategorias(false)} className="w-full py-3 bg-blue-50 text-blue-600 font-bold rounded-xl mt-4 hover:bg-blue-100 transition-colors">Volver al listado</button>
               </div>
            ) : (
               <div className="space-y-3">
                 {listaVisualizar.map(p => {
                    const s = getEstadoInfo(p);
                    const isT = p.categoria === 'tarjeta';
                    const disp = isT ? (p.lineaCredito || 0) - (p.monto || 0) : 0;
                    return (
                      <div key={p.id} className={`p-4 rounded-xl border shadow-sm relative transition-all ${s.bg}`}>
                         <div className="flex justify-between items-start">
                            <div className="flex gap-3 items-center">
                               <button onClick={()=>iniciarPago(p)} className="active:scale-90 transition-transform">{p.estado==='pagado'?<CheckCircle className="text-green-600"/>:<Circle className="opacity-50"/>}</button>
                               <div><div className={`font-bold leading-tight ${p.estado==='pagado'?'line-through opacity-50':''}`}>{p.concepto}</div>
                               <div className="text-[10px] uppercase font-bold opacity-70 mt-1">{p.categoria} | {s.lbl} | {new Date(p.fecha).toLocaleDateString('es-PY', {day:'numeric',month:'short'})}</div></div>
                            </div>
                            <div className="flex flex-col gap-2">
                               <button onClick={()=>{setTipoOperacion('gasto'); setFormulario(p); setModalAbierto(true)}} className="bg-white p-1 rounded border text-blue-400 hover:bg-blue-50"><Pencil size={14}/></button>
                               <button onClick={()=>borrarItem(p.id,'gasto')} className="bg-white p-1 rounded border text-red-300 hover:bg-red-50"><Trash2 size={14}/></button>
                            </div>
                         </div>
                         <div className={`pl-9 mt-2 text-2xl font-black text-gray-900 ${p.estado==='pagado'?'opacity-40':''}`}>Gs. {formatGs(p.monto)}</div>
                         {isT && <div className="mt-2 ml-9 bg-white/60 p-2 rounded text-[10px] space-y-1">
                            <div className="flex justify-between"><span>Disp:</span> <span className={disp<0?'text-red-600 font-bold':'text-green-600 font-bold'}>{formatGs(disp)}</span></div>
                            {p.interes>0 && <div className="flex justify-between text-red-600 font-bold"><span>Int:</span> <span>{formatGs(p.interes)}</span></div>}
                         </div>}
                         {p.estado==='pagado' && (p.comprobanteImg || p.comprobante) && <div className="pl-9 mt-2"><button onClick={()=>{if(p.comprobanteImg) setModalImagen(p.comprobanteImg)}} className="text-[10px] bg-purple-100 text-purple-700 px-2 py-1 rounded font-bold flex gap-1 items-center hover:bg-purple-200 transition-colors"><Eye size={10}/> {p.comprobante || 'Ver Foto'}</button></div>}
                      </div>
                    )
                 })}
               </div>
            )}
          </div>
       </div>
       
       <button onClick={()=>{setTipoOperacion('gasto'); setFormulario({id:null, concepto:'', monto:'', fecha:fechaEjemplo(mesSeleccionado, 5), categoria:'otros', repetir:false, repetirMonto:true}); setModalAbierto(true)}} className="fixed bottom-6 right-6 bg-blue-600 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center active:scale-90 transition-transform hover:bg-blue-700"><Plus size={28}/></button>

       {/* MODAL CREAR/EDITAR */}
       {modalAbierto && (
         <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
             <div className="flex justify-between mb-4"><h3 className="font-bold text-lg text-gray-800">{formulario.id?'Editar':'Nuevo'}</h3><button onClick={()=>setModalAbierto(false)} className="bg-gray-100 p-1 rounded-full"><X/></button></div>
             {!formulario.id && <div className="flex bg-gray-100 p-1 rounded-lg mb-4"><button onClick={()=>setTipoOperacion('gasto')} className={`flex-1 py-1 text-sm font-bold rounded transition-all ${tipoOperacion==='gasto'?'bg-white shadow text-gray-800':'text-gray-400'}`}>Gasto</button><button onClick={()=>setTipoOperacion('ingreso')} className={`flex-1 py-1 text-sm font-bold rounded transition-all ${tipoOperacion==='ingreso'?'bg-white shadow text-green-600':'text-gray-400'}`}>Ingreso</button></div>}
             <div className="space-y-3">
                {tipoOperacion==='gasto' && <div className="grid grid-cols-4 gap-2">{['vivienda','tarjeta','servicios','otros'].map(c=><button key={c} onClick={()=>setFormulario({...formulario, categoria:c})} className={`p-2 rounded border text-[10px] font-bold uppercase transition-all ${formulario.categoria===c?'border-blue-500 bg-blue-50 text-blue-600':'border-gray-100 text-gray-400'}`}>{getIcono(c)}</button>)}</div>}
                <input placeholder="Concepto" className="w-full p-3 bg-gray-50 rounded border focus:border-blue-500 outline-none" value={formulario.concepto} onChange={e=>setFormulario({...formulario, concepto:e.target.value})}/>
                
                {tipoOperacion==='gasto' && formulario.categoria==='tarjeta' ? (
                   <div className="bg-blue-50 p-2 rounded space-y-2 border border-blue-100">
                      <input type="number" placeholder="Total a Pagar" className="w-full p-2 bg-white rounded border font-bold text-blue-900 outline-none" value={formulario.monto} onChange={e=>setFormulario({...formulario, monto:e.target.value})}/>
                      <div className="flex gap-2">
                         <input type="number" placeholder="Mínimo" className="w-full p-2 bg-white rounded border text-xs outline-none" value={formulario.pagoMinimo} onChange={e=>setFormulario({...formulario, pagoMinimo:e.target.value})}/>
                         <input type="number" placeholder="Interés" className="w-full p-2 bg-white rounded border text-xs text-red-600 outline-none" value={formulario.interes} onChange={e=>setFormulario({...formulario, interes:e.target.value})}/>
                      </div>
                      <div className="flex gap-2">
                         <input type="number" placeholder="Línea Cred." className="w-full p-2 bg-white rounded border text-xs outline-none" value={formulario.lineaCredito} onChange={e=>setFormulario({...formulario, lineaCredito:e.target.value})}/>
                         <input type="date" className="w-full p-2 bg-white rounded border outline-none" value={formulario.fecha} onChange={e=>setFormulario({...formulario, fecha:e.target.value})}/>
                      </div>
                   </div>
                ) : (
                   <div className="flex gap-2">
                      <input type="number" placeholder="Monto" className="w-full p-3 bg-gray-50 rounded border font-bold outline-none" value={formulario.monto} onChange={e=>setFormulario({...formulario, monto:e.target.value})}/>
                      <input type="date" className="w-full p-3 bg-gray-50 rounded border outline-none" value={formulario.fecha} onChange={e=>setFormulario({...formulario, fecha:e.target.value})}/>
                   </div>
                )}

                <div className="pt-2 border-t text-xs text-gray-500">
                   {!formulario.id ? (
                      <div className="space-y-2">
                         <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formulario.repetir} onChange={()=>setFormulario({...formulario, repetir:!formulario.repetir})}/> Repetir todo el año</label>
                         {formulario.repetir && <div className="pl-4 flex gap-3"><label className="cursor-pointer"><input type="radio" checked={formulario.repetirMonto} onChange={()=>setFormulario({...formulario, repetirMonto:true})}/> Mismo monto</label><label className="cursor-pointer"><input type="radio" checked={!formulario.repetirMonto} onChange={()=>setFormulario({...formulario, repetirMonto:false})}/> Monto 0</label></div>}
                      </div>
                   ) : formulario.groupId ? (
                      <div className="flex gap-3"><label className="cursor-pointer"><input type="radio" checked={formulario.modoEdicion==='solo_este'} onChange={()=>setFormulario({...formulario, modoEdicion:'solo_este'})}/> Solo este</label><label className="cursor-pointer"><input type="radio" checked={formulario.modoEdicion==='todos_futuros'} onChange={()=>setFormulario({...formulario, modoEdicion:'todos_futuros'})}/> Este y futuros</label></div>
                   ) : null}
                </div>
                
                <button onClick={guardarOperacion} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl mt-2 hover:bg-blue-700 transition-colors">Guardar</button>
             </div>
           </div>
         </div>
       )}

       {modalPago && (
         <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95">
            <div className="bg-white w-full max-w-sm rounded-2xl p-6 text-center space-y-4">
               <h3 className="font-bold text-lg text-gray-800">Confirmar Pago</h3>
               <input type="date" className="w-full p-2 border rounded text-center outline-none" value={datosPago.fechaReal} onChange={e=>setDatosPago({...datosPago, fechaReal:e.target.value})}/>
               <input placeholder="Medio (Ej. Itaú)" className="w-full p-2 border rounded text-center outline-none" value={datosPago.metodo} onChange={e=>setDatosPago({...datosPago, metodo:e.target.value})}/>
               <input placeholder="Nro Comprobante" className="w-full p-2 border rounded text-center outline-none" value={datosPago.comprobante} onChange={e=>setDatosPago({...datosPago, comprobante:e.target.value})}/>
               <div onClick={()=>fileInputRef.current.click()} className="p-4 border-2 border-dashed rounded cursor-pointer text-gray-400 hover:bg-gray-50 transition-colors">{datosPago.imagen?<img src={datosPago.imagen} className="h-20 mx-auto object-contain"/>:<Camera className="mx-auto"/>}</div>
               <input type="file" ref={fileInputRef} hidden onChange={handleFileChange} accept="image/*"/>
               <div className="flex gap-2"><button onClick={()=>setModalPago(null)} className="flex-1 py-2 bg-gray-100 rounded font-bold hover:bg-gray-200 transition-colors">Cancelar</button><button onClick={confirmarPago} className="flex-1 py-2 bg-green-600 text-white rounded font-bold hover:bg-green-700 transition-colors">Pagar</button></div>
            </div>
         </div>
       )}

       {modalMenu && <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm" onClick={()=>setModalMenu(false)}>
          <div className="bg-white w-full max-w-sm rounded-2xl p-6 space-y-3 animate-in slide-in-from-bottom-10" onClick={e=>e.stopPropagation()}>
             <h3 className="font-bold text-xl mb-1">Configuración</h3>
             <p className="text-xs text-gray-400 mb-4 flex items-center gap-1"><Clock size={12}/> Última copia: {ultimoBackup}</p>
             
             <button onClick={exportarDatos} className="w-full p-4 bg-blue-50 rounded-xl flex gap-3 items-center hover:bg-blue-100 transition-colors border border-blue-100"><Download className="text-blue-600"/> <div className="text-left"><div className="font-bold text-gray-800">Guardar Copia</div><div className="text-xs text-gray-500">Descargar mis datos</div></div></button>
             
             <div className="relative">
                <input type="file" ref={backupInputRef} hidden onChange={importarDatos} accept=".json"/>
                <button onClick={()=>backupInputRef.current.click()} className="w-full p-4 bg-green-50 rounded-xl flex gap-3 items-center hover:bg-green-100 transition-colors border border-green-100"><Upload className="text-green-600"/> <div className="text-left"><div className="font-bold text-gray-800">Restaurar</div><div className="text-xs text-gray-500">Cargar copia de seguridad</div></div></button>
             </div>
             
             <button onClick={()=>setModalMenu(false)} className="w-full py-3 font-bold text-gray-400 mt-4 hover:text-gray-600">Cerrar</button>
          </div>
       </div>}

       {modalImagen && <div className="fixed inset-0 bg-black/90 z-[70] flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in" onClick={()=>setModalImagen(null)}><button className="absolute top-4 right-4 text-white p-2 bg-white/20 rounded-full"><X/></button><img src={modalImagen} className="max-h-screen max-w-full rounded shadow-2xl"/></div>}
    </div>
  );
}
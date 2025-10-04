import React, { useState, useEffect } from "react";
import "./styles.css";

// Firebase imports
import { db, auth } from "./firebase";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

// ===== SISTEMA DE ALMACENAMIENTO HÍBRIDO =====
const guardarEnFirebase = async (inspeccionData) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      // Fallback a localStorage si no hay usuario autenticado
      return guardarEnLocal(inspeccionData);
    }

    const inspeccionConUsuario = {
      ...inspeccionData,
      userId: user.uid,
      usuario: user.email,
      fechaGuardado: new Date().toISOString(),
      fechaActualizacion: new Date().toISOString(),
    };

    // Para nuevas inspecciones (sin ID o con ID temporal)
    if (!inspeccionData.id || inspeccionData.id.toString().includes("local_")) {
      // Crear nuevo documento
      const docRef = await addDoc(
        collection(db, "inspecciones"),
        inspeccionConUsuario
      );
      return docRef.id;
    } else {
      // Actualizar existente
      const docRef = doc(db, "inspecciones", inspeccionData.id);
      await updateDoc(docRef, inspeccionConUsuario);
      return inspeccionData.id;
    }
  } catch (error) {
    console.error("Error guardando en Firebase:", error);
    // Fallback a localStorage
    return guardarEnLocal(inspeccionData);
  }
};

const cargarInspeccionesFirebase = async () => {
  try {
    const user = auth.currentUser;
    if (!user) return cargarInspeccionesGuardadas();

    const q = query(
      collection(db, "inspecciones"),
      where("userId", "==", user.uid),
      orderBy("fechaGuardado", "desc")
    );

    const querySnapshot = await getDocs(q);
    const inspecciones = [];

    querySnapshot.forEach((doc) => {
      inspecciones.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    return inspecciones;
  } catch (error) {
    console.error("Error cargando de Firebase:", error);
    return cargarInspeccionesGuardadas();
  }
};

// Sistema localStorage como respaldo
const guardarEnLocal = (inspeccionData) => {
  try {
    const inspeccionesGuardadas = JSON.parse(
      localStorage.getItem("inspeccionesGas226") || "[]"
    );

    const nuevaInspeccion = {
      ...inspeccionData,
      id: inspeccionData.id || `local_${Date.now()}`,
      fechaGuardado: new Date().toISOString(),
    };

    const inspeccionesFiltradas = inspeccionesGuardadas.filter(
      (i) => i.id !== nuevaInspeccion.id
    );
    inspeccionesFiltradas.unshift(nuevaInspeccion);

    localStorage.setItem(
      "inspeccionesGas226",
      JSON.stringify(inspeccionesFiltradas)
    );
    return nuevaInspeccion.id;
  } catch (error) {
    console.error("Error guardando en local:", error);
    return null;
  }
};
const cargarInspeccionesGuardadas = () => {
  try {
    return JSON.parse(localStorage.getItem("inspeccionesGas226") || "[]");
  } catch (error) {
    return [];
  }
};

// ===== CATÁLOGO COMPLETO DE ARTEFACTOS =====
const artefactosConfig = {
  calefon: {
    nombre: "Calefón",
    icon: "🔥",
    marcas: [
      "Orbis",
      "Peisa",
      "Eslabón de Lujo",
      "Longvie",
      "Dream",
      "Slim",
      "Corona",
      "Otra",
    ],
    potencias: [
      "10,000 kcal/h",
      "14,000 kcal/h",
      "18,000 kcal/h",
      "21,000 kcal/h",
      "24,000 kcal/h",
      "Otra",
    ],
    preguntas: [
      {
        id: "marca",
        pregunta: "Marca del calefón",
        tipo: "select",
        opciones: [],
      },
      {
        id: "potencia",
        pregunta: "Potencia calórica",
        tipo: "select",
        opciones: [],
      },
      {
        id: "rejillas_ventilacion",
        pregunta: "¿Tiene rejillas de ventilación reglamentarias?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, correctamente instaladas" },
          { valor: "defecto_secundario", label: "⚠️ Incompletas o obstruidas" },
          { valor: "defecto_principal", label: "❌ Ausentes" },
        ],
      },
      {
        id: "conductos_evacuacion",
        pregunta: "¿Tiene conductos de evacuación correctos?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, correctamente instalados" },
          { valor: "defecto_secundario", label: "⚠️ Con deficiencias" },
          { valor: "defecto_principal", label: "❌ Ausentes o disfuncionales" },
        ],
      },
      {
        id: "valvula_seguridad",
        pregunta: "¿Válvula de seguridad funciona?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, funciona correctamente" },
          { valor: "defecto_principal", label: "❌ No funciona" },
        ],
      },
    ],
  },
  termotanque: {
    nombre: "Termotanque",
    icon: "💧",
    marcas: [
      "Orbis",
      "Peisa",
      "Eslabón de Lujo",
      "Longvie",
      "Roca",
      "Ferrum",
      "Otra",
    ],
    potencias: [
      "10,000 kcal/h",
      "15,000 kcal/h",
      "20,000 kcal/h",
      "25,000 kcal/h",
      "30,000 kcal/h",
      "Otra",
    ],
    preguntas: [
      {
        id: "marca",
        pregunta: "Marca del termotanque",
        tipo: "select",
        opciones: [],
      },
      {
        id: "potencia",
        pregunta: "Potencia calórica",
        tipo: "select",
        opciones: [],
      },
      {
        id: "rejillas_ventilacion",
        pregunta: "¿Tiene rejillas de ventilación reglamentarias?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, correctamente instaladas" },
          { valor: "defecto_secundario", label: "⚠️ Incompletas u obstruidas" },
          { valor: "defecto_principal", label: "❌ Ausentes" },
        ],
      },
      {
        id: "conductos_evacuacion",
        pregunta: "¿Tiene conductos de evacuación correctos?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, correctamente instalados" },
          { valor: "defecto_secundario", label: "⚠️ Con deficiencias" },
          { valor: "defecto_principal", label: "❌ Ausentes o disfuncionales" },
        ],
      },
    ],
  },
  cocina: {
    nombre: "Cocina",
    icon: "👨‍🍳",
    marcas: [
      "Longvie",
      "Orbis",
      "Dream",
      "Patrick",
      "Whirlpool",
      "Gafa",
      "Otra",
    ],
    potencias: [
      "8,000 kcal/h",
      "10,000 kcal/h",
      "12,000 kcal/h",
      "15,000 kcal/h",
      "Otra",
    ],
    preguntas: [
      {
        id: "marca",
        pregunta: "Marca de la cocina",
        tipo: "select",
        opciones: [],
      },
      {
        id: "potencia",
        pregunta: "Potencia total",
        tipo: "select",
        opciones: [],
      },
      {
        id: "rejillas_ventilacion",
        pregunta: "¿El ambiente tiene rejillas de ventilación?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, correctamente instaladas" },
          { valor: "defecto_secundario", label: "⚠️ Incompletas u obstruidas" },
          { valor: "defecto_principal", label: "❌ Ausentes" },
        ],
      },
      {
        id: "valvulas_seguridad",
        pregunta: "¿Válvulas de seguridad de hornos funcionan?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, funcionan correctamente" },
          { valor: "defecto_principal", label: "❌ No funcionan" },
        ],
      },
    ],
  },
  estufa: {
    nombre: "Estufa",
    icon: "❄️",
    marcas: ["Mastergas", "Brugg", "Cañones", "Luxmore", "Gamma", "Otra"],
    potencias: [
      "2,500 kcal/h",
      "3,000 kcal/h",
      "4,000 kcal/h",
      "5,000 kcal/h",
      "6,000 kcal/h",
      "Otra",
    ],
    preguntas: [
      {
        id: "marca",
        pregunta: "Marca de la estufa",
        tipo: "select",
        opciones: [],
      },
      {
        id: "potencia",
        pregunta: "Potencia calórica",
        tipo: "select",
        opciones: [],
      },
      {
        id: "rejillas_ventilacion",
        pregunta: "¿El ambiente tiene rejillas de ventilación?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, correctamente instaladas" },
          { valor: "defecto_secundario", label: "⚠️ Incompletas u obstruidas" },
          { valor: "defecto_principal", label: "❌ Ausentes" },
        ],
      },
      {
        id: "tipo_camara",
        pregunta: "Tipo de cámara de combustión",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Estanca o con conducto" },
          { valor: "defecto_principal", label: "❌ Abierta sin conducto" },
        ],
      },
    ],
  },
  calefactor: {
    nombre: "Calefactor",
    icon: "🌡️",
    marcas: ["Roca", "Ici Caldaie", "Baxi", "Vaillant", "Wolf", "Otra"],
    potencias: [
      "15,000 kcal/h",
      "20,000 kcal/h",
      "25,000 kcal/h",
      "30,000 kcal/h",
      "40,000 kcal/h",
      "Otra",
    ],
    preguntas: [
      {
        id: "marca",
        pregunta: "Marca del calefactor",
        tipo: "select",
        opciones: [],
      },
      {
        id: "potencia",
        pregunta: "Potencia calórica",
        tipo: "select",
        opciones: [],
      },
      {
        id: "rejillas_ventilacion",
        pregunta: "¿Tiene rejillas de ventilación reglamentarias?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, correctamente instaladas" },
          { valor: "defecto_secundario", label: "⚠️ Incompletas u obstruidas" },
          { valor: "defecto_principal", label: "❌ Ausentes" },
        ],
      },
      {
        id: "conductos_evacuacion",
        pregunta: "¿Tiene conductos de evacuación correctos?",
        tipo: "select",
        opciones: [
          { valor: "correcto", label: "✅ Sí, correctamente instalados" },
          { valor: "defecto_secundario", label: "⚠️ Con deficiencias" },
          { valor: "defecto_principal", label: "❌ Ausentes o disfuncionales" },
        ],
      },
    ],
  },
};

// Llenar opciones dinámicamente
Object.keys(artefactosConfig).forEach((tipo) => {
  const config = artefactosConfig[tipo];
  config.preguntas.find((p) => p.id === "marca").opciones = [
    { valor: "", label: "SELECCIONAR MARCA" },
    ...config.marcas.map((marca) => ({ valor: marca, label: marca })),
  ];
  config.preguntas.find((p) => p.id === "potencia").opciones = [
    { valor: "", label: "SELECCIONAR POTENCIA" },
    ...config.potencias.map((potencia) => ({
      valor: potencia,
      label: potencia,
    })),
  ];
});

// ===== GENERACIÓN DE PDF =====
const generarPDF = (inspeccion) => {
  const contenido = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Inspección ${
    inspeccion.address
  }</title>
  <style>body{font-family:Arial;margin:20px;color:#333;line-height:1.4;font-size:12px;}
  .header{text-align:center;border-bottom:2px solid #2c5aa0;padding-bottom:10px;margin-bottom:15px;}
  .header h1{color:#2c5aa0;margin:0;font-size:16px;}.section{margin-bottom:15px;}
  .section h3{background:#f8f9fa;padding:6px;border-left:3px solid #2c5aa0;margin:0 0 8px 0;font-size:13px;}
  .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0;}
  .info-item{margin:3px 0;}.info-label{font-weight:bold;color:#555;}
  .defecto-principal{background:#ffebee;padding:6px;margin:3px 0;border-left:3px solid #c62828;font-size:11px;}
  .defecto-secundario{background:#fff3e0;padding:6px;margin:3px 0;border-left:3px solid #ef6c00;font-size:11px;}
  .artefacto-card{border:1px solid #ddd;padding:6px;margin:4px 0;border-radius:3px;font-size:11px;}
  .footer{margin-top:20px;padding-top:10px;border-top:1px solid #ddd;text-align:center;color:#666;font-size:10px;}
  table{width:100%;border-collapse:collapse;margin:8px 0;font-size:11px;}th,td{border:1px solid #ddd;padding:5px;}
  th{background:#f5f5f5;}.badge{padding:1px 4px;border-radius:2px;font-size:9px;font-weight:bold;margin-left:6px;}
  .badge-high{background:#ffebee;color:#c62828;}.badge-medium{background:#fff3e0;color:#ef6c00;}
  .badge-low{background:#e8f5e8;color:#2e7d32;}@media print{body{margin:10mm;}.section{margin-bottom:12px;}}
  </style></head><body>
  <div class="header"><h1>INFORME DE INSPECCIÓN NAG-226</h1><p>ENARGAS</p></div>
  <div class="section"><h3>📋 DATOS GENERALES</h3><div class="info-grid">
  <div class="info-item"><span class="info-label">Dirección:</span> ${
    inspeccion.address
  }</div>
  <div class="info-item"><span class="info-label">Cliente:</span> ${
    inspeccion.clientName
  }</div>
  <div class="info-item"><span class="info-label">Inspector:</span> ${
    inspeccion.inspector
  }</div>
  <div class="info-item"><span class="info-label">Fecha:</span> ${
    inspeccion.completionDate || new Date().toLocaleDateString()
  }</div>
  </div></div>
  ${
    inspeccion.inspectionData
      ? `
  <div class="section"><h3>🔥 ARTEFACTOS</h3>
  ${
    inspeccion.inspectionData.artefactos
      ?.map(
        (art) => `
  <div class="artefacto-card"><strong>${art.nombre}</strong> ${
          art.marca ? `- ${art.marca}` : ""
        } ${art.potencia ? `(${art.potencia})` : ""}
  <span class="badge ${
    art.estado === "defecto_principal"
      ? "badge-high"
      : art.estado === "defecto_secundario"
      ? "badge-medium"
      : "badge-low"
  }">
  ${
    art.estado === "defecto_principal"
      ? "DEFECTO PRINCIPAL"
      : art.estado === "defecto_secundario"
      ? "DEFECTO SECUNDARIO"
      : "CORRECTO"
  }
  </span></div>`
      )
      .join("") || "<p>No hay artefactos</p>"
  }
  </div>
  <div class="section"><h3>🔍 PRUEBAS</h3><table>
  <tr><th>Prueba</th><th>Resultado</th></tr>
  <tr><td>Hermeticidad</td><td>${
    inspeccion.inspectionData.pruebas?.hermeticidad?.resultado === "aprobado"
      ? "✅ APROBADO"
      : "❌ RECHAZADO"
  }</td></tr>
  <tr><td>Fugas</td><td>${
    inspeccion.inspectionData.pruebas?.fugas?.resultado === "aprobado"
      ? "✅ SIN FUGAS"
      : "❌ FUGAS DETECTADAS"
  }</td></tr>
  <tr><td>Monóxido</td><td>${
    inspeccion.inspectionData.pruebas?.monoxidoCarbono?.ppm || 0
  } ppm</td></tr>
  </table></div>
  <div class="section"><h3>🚨 DEFECTOS</h3>
  <h4>Principales</h4>${
    inspeccion.inspectionData.defectos?.principales?.length > 0
      ? inspeccion.inspectionData.defectos.principales
          .map(
            (d) => `
    <div class="defecto-principal"><strong>${d.descripcion}</strong></div>`
          )
          .join("")
      : "<p>No hay</p>"
  }
  <h4>Secundarios</h4>${
    inspeccion.inspectionData.defectos?.secundarios?.length > 0
      ? inspeccion.inspectionData.defectos.secundarios
          .map(
            (d) => `
    <div class="defecto-secundario"><strong>${d.descripcion}</strong><br>Plazo: ${d.plazo} días</div>`
          )
          .join("")
      : "<p>No hay</p>"
  }
  </div>`
      : "<p>No hay datos</p>"
  }
  <div class="footer"><p>Generado por InspectorGas 226 - ${new Date().toLocaleString()}</p></div>
  </body></html>`;

  const ventana = window.open("", "_blank");
  ventana.document.write(contenido);
  ventana.document.close();
  setTimeout(() => ventana.print(), 500);
};

// ===== COMPONENTE PRINCIPAL =====
function App() {
  const [user, setUser] = useState(null);
  const [inspections, setInspections] = useState([]);
  const [showNewInspection, setShowNewInspection] = useState(false);
  const [currentInspection, setCurrentInspection] = useState(null);
  const [viewCompletedInspection, setViewCompletedInspection] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Escuchar cambios de autenticación
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser({
          email: user.email,
          uid: user.uid,
          name: user.email.split("@")[0],
        });
        // Cargar inspecciones desde Firebase
        const inspecciones = await cargarInspeccionesFirebase();
        setInspections(inspecciones);
      } else {
        setUser(null);
        // Cargar inspecciones locales
        const inspecciones = cargarInspeccionesGuardadas();
        setInspections(inspecciones);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const firebaseUser = userCredential.user;

      // Determinar el rol basado en el email
      let userRole = "inspector";
      let userName = firebaseUser.email.split("@")[0];

      if (email === "admin@nag226.com") {
        userRole = "admin";
        userName = "Administrador";
      } else if (email === "inspector1@nag226.com") {
        userRole = "inspector";
        userName = "Inspector 1";
      } else if (email === "inspector2@nag226.com") {
        userRole = "inspector";
        userName = "Inspector 2";
      }

      setUser({
        email: firebaseUser.email,
        uid: firebaseUser.uid,
        name: userName,
        role: userRole, // ← Asegurar que el rol se guarde correctamente
      });
    } catch (error) {
      console.error("Error en login:", error);
      // Fallback al sistema antiguo para testing
      const users = [
        {
          email: "admin@nag226.com",
          password: "admin123",
          role: "admin",
          name: "Administrador",
        },
        {
          email: "inspector1@nag226.com",
          password: "inspector123",
          role: "inspector",
          name: "Inspector 1",
        },
        {
          email: "inspector2@nag226.com",
          password: "inspector123",
          role: "inspector",
          name: "Inspector 2",
        },
      ];

      const user = users.find(
        (u) => u.email === email && u.password === password
      );
      if (user) {
        setUser({
          email: user.email,
          role: user.role, // ← Aquí también
          name: user.name,
          uid: `local_${Date.now()}`,
        });
      } else {
        alert("Credenciales incorrectas. Usa: admin@nag226.com / admin123");
      }
    } finally {
      setLoading(false);
    }
  };

  const createInspection = async (inspectionData) => {
    try {
      setLoading(true);

      const tempId = `temp_${Date.now()}`;
      const newInspection = {
        ...inspectionData,
        id: tempId,
        status: "pending",
        assignedDate: new Date().toISOString().split("T")[0],
        inspector: user.name,
        inspectorId: user.uid, // ← NUEVO: ID del inspector
        assignedBy: user.role === "admin" ? user.name : "auto", // ← NUEVO: Quién asignó
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        fechaGuardado: new Date().toISOString(),
        isAssigned: user.role === "admin", // ← NUEVO: Si fue asignada
      };

      setInspections((prev) => [newInspection, ...prev]);
      setShowNewInspection(false);

      setTimeout(async () => {
        try {
          await guardarEnFirebase(newInspection);
          const updatedInspections = await cargarInspeccionesFirebase();
          setInspections(updatedInspections);
        } catch (error) {
          console.error("Error guardando:", error);
        }
      }, 100);

      alert("✅ Inspección creada!");
    } catch (error) {
      console.error("Error:", error);
      alert("❌ Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const startInspection = (inspection) => {
    setCurrentInspection({ ...inspection, status: "in_progress" });
  };

  const saveInspection = async (data) => {
    try {
      setLoading(true);
      const inspectionComplete = {
        ...currentInspection,
        status: "completed",
        inspectionData: data,
        completionDate: new Date().toISOString().split("T")[0],
      };

      await guardarEnFirebase(inspectionComplete);

      // Actualizar la lista
      const updatedInspections = await cargarInspeccionesFirebase();
      setInspections(updatedInspections);

      setCurrentInspection(null);
      alert("🎉 Inspección guardada y sincronizada!");
    } catch (error) {
      alert("❌ Error guardando: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const viewInspection = (inspection) => {
    setViewCompletedInspection(inspection);
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error en logout:", error);
    } finally {
      setUser(null);
      setCurrentInspection(null);
      setViewCompletedInspection(null);
    }
  };

  const getInspectionsProximasVencer = () => {
    const hoy = new Date();
    return inspections.filter((inspection) => {
      if (inspection.status !== "completed" && inspection.dueDate) {
        const diffTime = new Date(inspection.dueDate) - hoy;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 5 && diffDays >= 0;
      }
      return false;
    });
  };

  // Renderizado condicional
  if (currentInspection) {
    return (
      <InspectionFormNAG226
        inspection={currentInspection}
        onBack={() => setCurrentInspection(null)}
        onSave={saveInspection}
      />
    );
  }

  if (viewCompletedInspection) {
    return (
      <CompletedInspectionView
        inspection={viewCompletedInspection}
        onBack={() => setViewCompletedInspection(null)}
        onExportPDF={generarPDF}
      />
    );
  }

  if (!user) {
    return <LoginScreen onLogin={login} loading={loading} />;
  }

  return (
    <Dashboard
      user={user}
      inspections={inspections}
      onCreateInspection={createInspection}
      onStartInspection={startInspection}
      onViewInspection={viewInspection}
      onLogout={logout}
      showNewInspection={showNewInspection}
      setShowNewInspection={setShowNewInspection}
      inspeccionesProximas={getInspectionsProximasVencer()}
      loading={loading}
    />
  );
}
// En el componente App, después de las otras funciones
const assignTask = async (taskData) => {
  try {
    setLoading(true);

    // Encontrar la inspección
    const inspection = inspections.find((i) => i.id === taskData.inspectionId);
    if (!inspection) {
      alert("Inspección no encontrada");
      return;
    }

    // Actualizar la inspección
    const updatedInspection = {
      ...inspection,
      inspector: taskData.inspectorName,
      inspectorId: taskData.inspectorId,
      isAssigned: true,
      assignedBy: user.name,
      taskDescription: taskData.description,
      dueDate: taskData.dueDate,
      priority: taskData.priority,
    };

    await guardarEnFirebase(updatedInspection);

    // Actualizar la lista local
    const updatedInspections = inspections.map((i) =>
      i.id === taskData.inspectionId ? updatedInspection : i
    );
    setInspections(updatedInspections);

    alert(`✅ Tarea asignada a ${taskData.inspectorName}`);
  } catch (error) {
    console.error("Error asignando tarea:", error);
    alert("❌ Error asignando tarea");
  } finally {
    setLoading(false);
  }
};

const reassignTask = async (inspectionId, newInspectorId) => {
  try {
    if (!newInspectorId) return;

    const inspection = inspections.find((i) => i.id === inspectionId);
    const newInspector = users.find((u) => u.uid === newInspectorId);

    if (!inspection || !newInspector) {
      alert("Datos no encontrados");
      return;
    }

    const updatedInspection = {
      ...inspection,
      inspector: newInspector.name,
      inspectorId: newInspector.uid,
      assignedBy: user.name,
    };

    await guardarEnFirebase(updatedInspection);

    const updatedInspections = inspections.map((i) =>
      i.id === inspectionId ? updatedInspection : i
    );
    setInspections(updatedInspections);

    alert(`✅ Tarea reasignada a ${newInspector.name}`);
  } catch (error) {
    console.error("Error reasignando:", error);
    alert("❌ Error reasignando tarea");
  }
};
// ===== COMPONENTES =====

function LoginScreen({ onLogin, loading }) {
  return (
    <div className="login-container">
      <div className="technical-login-card">
        <div className="login-header-technical">
          <div className="technical-logo">
            <div className="logo-icon-technical">⚡</div>
            <div className="logo-text">
              <h1>INSPECTOR GAS 226</h1>
              <p>Sistema de Inspecciones NAG-226</p>
            </div>
          </div>
          <div className="normativa-badge">ENARGAS 2024</div>
        </div>

        <div className="technical-quick-access">
          <div className="access-grid">
            <div
              className="access-card"
              onClick={() => onLogin("admin@nag226.com", "admin123")}
            >
              <div className="access-icon admin">👑</div>
              <div className="access-info">
                <h4>ADMINISTRADOR</h4>
                <p>Acceso total</p>
                <small>admin@nag226.com</small>
              </div>
            </div>
            <div
              className="access-card"
              onClick={() => onLogin("inspector1@nag226.com", "inspector123")}
            >
              <div className="access-icon inspector">🔧</div>
              <div className="access-info">
                <h4>INSPECTOR 1</h4>
                <p>Juan Pérez</p>
                <small>inspector1@nag226.com</small>
              </div>
            </div>
            <div
              className="access-card"
              onClick={() => onLogin("inspector2@nag226.com", "inspector123")}
            >
              <div className="access-icon inspector">🔧</div>
              <div className="access-info">
                <h4>INSPECTOR 2</h4>
                <p>María García</p>
                <small>inspector2@nag226.com</small>
              </div>
            </div>
          </div>
          {loading && (
            <div className="loading-overlay">
              <div className="loading-spinner">⏳ Conectando...</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Dashboard({
  user,
  inspections,
  onCreateInspection,
  onStartInspection,
  onViewInspection,
  onLogout,
  showNewInspection,
  setShowNewInspection,
  inspeccionesProximas,
  loading,
}) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const isAdmin = user.role === "admin";

  // Función para filtrar inspecciones
  const filteredInspections = inspections.filter((inspection) => {
    // Filtro por búsqueda
    const matchesSearch =
      inspection.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.clientPhone?.includes(searchTerm) ||
      inspection.clientDni?.includes(searchTerm);

    // Filtro por estado
    const matchesStatus =
      filterStatus === "all" || inspection.status === filterStatus;

    // Filtro por prioridad
    const matchesPriority =
      filterPriority === "all" || inspection.priority === filterPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const stats = [
    {
      label: isAdmin ? "TOTAL" : "MIS INSPECCIONES",
      value: inspections.length,
      icon: "📊",
      color: "#3B82F6",
    },
    {
      label: "PENDIENTES",
      value: inspections.filter((i) => i.status === "pending").length,
      icon: "⏳",
      color: "#F59E0B",
    },
    {
      label: "EN CURSO",
      value: inspections.filter((i) => i.status === "in_progress").length,
      icon: "🔧",
      color: "#8B5CF6",
    },
    {
      label: "PRÓXIMAS A VENCER",
      value: inspeccionesProximas.length,
      icon: "⚠️",
      color: "#EF4444",
    },
  ];

  return (
    <div className="technical-dashboard">
      <header className="technical-header">
        <div className="header-content-technical">
          <div className="header-info-technical">
            <h1>{isAdmin ? "PANEL DE CONTROL" : "PANEL DEL INSPECTOR"}</h1>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">
                {isAdmin ? "Administrador" : "Inspector Técnico"}
              </span>
              <span className="sync-status">🟢 Conectado</span>
            </div>
          </div>
          <div className="header-actions">
            <button
              onClick={() => setShowNewInspection(true)}
              className="btn-primary-technical"
              disabled={loading}
            >
              {loading ? "⏳" : "+"} NUEVA INSPECCIÓN
            </button>
            <button
              onClick={onLogout}
              className="btn-logout-technical"
              disabled={loading}
            >
              CERRAR SESIÓN
            </button>
          </div>
        </div>

        <nav className="technical-nav">
          <button
            className={`nav-btn ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            📊 DASHBOARD
          </button>
          <button
            className={`nav-btn ${activeTab === "inspections" ? "active" : ""}`}
            onClick={() => setActiveTab("inspections")}
          >
            📋 {isAdmin ? "INSPECCIONES" : "MIS INSPECCIONES"}
          </button>
        </nav>
      </header>

      <main className="technical-content">
        {loading && (
          <div className="loading-overlay">
            <div className="loading-spinner">Sincronizando...</div>
          </div>
        )}
        {isAdmin && activeTab === "dashboard" && (
          <div className="admin-section">
            <TaskManager
              inspections={inspections}
              users={[
                {
                  uid: user.uid,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                },
                // En una app real, aquí vendrían los usuarios de tu base de datos
                {
                  uid: "inspector1",
                  name: "Inspector 1",
                  email: "inspector1@nag226.com",
                  role: "inspector",
                },
                {
                  uid: "inspector2",
                  name: "Inspector 2",
                  email: "inspector2@nag226.com",
                  role: "inspector",
                },
              ]}
              onAssignTask={assignTask}
              onReassignTask={reassignTask}
            />
          </div>
        )}

        {/* SECCIÓN DE BÚSQUEDA Y FILTROS */}
        {(activeTab === "inspections" || activeTab === "dashboard") && (
          <div className="search-filters-section">
            <div className="search-header">
              <h3>🔍 BUSCAR Y FILTRAR</h3>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Buscar por dirección, cliente, teléfono o DNI..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              {searchTerm && (
                <button
                  className="clear-search"
                  onClick={() => setSearchTerm("")}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="filters-row">
              <div className="filter-group">
                <label>📊 ESTADO:</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">Todos los estados</option>
                  <option value="pending">⏳ Pendientes</option>
                  <option value="in_progress">🔧 En curso</option>
                  <option value="completed">✅ Completadas</option>
                </select>
              </div>

              <div className="filter-group">
                <label>🚨 PRIORIDAD:</label>
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">Todas las prioridades</option>
                  <option value="high">🔴 Alta</option>
                  <option value="medium">🟡 Media</option>
                  <option value="low">🟢 Baja</option>
                </select>
              </div>

              <div className="results-counter">
                <span>
                  {filteredInspections.length} de {inspections.length}{" "}
                  inspecciones
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === "dashboard" && (
          <>
            <div className="technical-stats-grid">
              {stats.map((stat, index) => (
                <div key={index} className="technical-stat-card">
                  <div className="stat-header">
                    <div
                      className="stat-icon"
                      style={{ backgroundColor: stat.color }}
                    >
                      {stat.icon}
                    </div>
                    <div className="stat-titles">
                      <h3>{stat.label}</h3>
                    </div>
                  </div>
                  <div className="stat-value">{stat.value}</div>
                </div>
              ))}
            </div>

            {inspeccionesProximas.length > 0 && (
              <div className="alert-section">
                <h3>⚠️ INSPECCIONES PRÓXIMAS A VENCER</h3>
                <div className="alert-grid">
                  {inspeccionesProximas.map((inspection) => (
                    <div key={inspection.id} className="alert-card">
                      <div className="alert-content">
                        <h4>{inspection.address}</h4>
                        <p>Cliente: {inspection.clientName}</p>
                        <p>Vence: {inspection.dueDate}</p>
                      </div>
                      <div className="alert-actions">
                        <button
                          onClick={() => onStartInspection(inspection)}
                          className="btn-warning"
                        >
                          {isAdmin ? "REVISAR" : "INICIAR"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === "inspections" && (
          <InspectionsList
            inspections={filteredInspections}
            onStartInspection={onStartInspection}
            onViewInspection={onViewInspection}
            showActions={true}
          />
        )}
      </main>

      {showNewInspection && (
        <InspectionForm
          onSubmit={onCreateInspection}
          onCancel={() => setShowNewInspection(false)}
          loading={loading}
        />
      )}
    </div>
  );
}

function InspectionsList({
  inspections,
  onStartInspection,
  onViewInspection,
  showActions,
}) {
  const pending = inspections.filter((i) => i.status !== "completed");
  const completed = inspections.filter((i) => i.status === "completed");

  if (inspections.length === 0) {
    return (
      <div className="technical-empty-state">
        <div className="empty-icon">📋</div>
        <h3>NO HAY INSPECCIONES</h3>
        <p>Crea una nueva inspección para comenzar</p>
      </div>
    );
  }

  return (
    <div className="inspections-technical-section">
      <h2 className="technical-section-title">INSPECCIONES</h2>

      {pending.length > 0 && (
        <div className="inspections-group">
          <h3 className="group-title">ACTIVAS ({pending.length})</h3>
          <div className="technical-inspections-grid">
            {pending.map((inspection) => (
              <InspectionCard
                key={inspection.id}
                inspection={inspection}
                onStartInspection={onStartInspection}
                onViewInspection={onViewInspection}
                showActions={showActions}
              />
            ))}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div className="inspections-group">
          <h3 className="group-title">COMPLETADAS ({completed.length})</h3>
          <div className="technical-inspections-grid">
            {completed.map((inspection) => (
              <InspectionCard
                key={inspection.id}
                inspection={inspection}
                onStartInspection={onStartInspection}
                onViewInspection={onViewInspection}
                showActions={showActions}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InspectionCard({
  inspection,
  onStartInspection,
  onViewInspection,
  showActions,
}) {
  const getDaysUntilDue = () => {
    if (!inspection.dueDate) return null;
    const diffTime = new Date(inspection.dueDate) - new Date();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysUntilDue = getDaysUntilDue();

  return (
    <div className="technical-inspection-card">
      <div className="card-header-technical">
        <div className="card-title-section">
          <h3>📍 {inspection.address}</h3>
          <div className="card-badges">
            <span className={`priority-badge ${inspection.priority}`}>
              {inspection.priority === "high"
                ? "🔴 ALTA"
                : inspection.priority === "medium"
                ? "🟡 MEDIA"
                : "🟢 BAJA"}
            </span>
            <span className={`status-badge ${inspection.status}`}>
              {inspection.status === "pending"
                ? "⏳ PENDIENTE"
                : inspection.status === "in_progress"
                ? "🔧 EN CURSO"
                : "✅ COMPLETADA"}
            </span>
          </div>
        </div>
        {daysUntilDue !== null &&
          daysUntilDue <= 5 &&
          inspection.status !== "completed" && (
            <div className="due-warning">⚠️ VENCE EN {daysUntilDue} DÍAS</div>
          )}
      </div>

      <div className="card-content-technical">
        <div className="info-grid">
          <div className="info-item-technical">
            <span className="info-label">CLIENTE:</span>
            <span className="info-value">{inspection.clientName}</span>
          </div>
          <div className="info-item-technical">
            <span className="info-label">TELÉFONO:</span>
            <span className="info-value">{inspection.clientPhone}</span>
          </div>
          <div className="info-item-technical">
            <span className="info-label">INSPECTOR:</span>
            <span className="info-value">{inspection.inspector}</span>
          </div>
        </div>
      </div>

      {showActions && (
        <div className="card-actions-technical">
          {inspection.status === "completed" ? (
            <button
              onClick={() => onViewInspection(inspection)}
              className="btn-view-technical"
            >
              👁️ VER INSPECCIÓN
            </button>
          ) : (
            <button
              onClick={() => onStartInspection(inspection)}
              className="btn-start-technical"
            >
              🚀 {inspection.status === "pending" ? "INICIAR" : "CONTINUAR"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function InspectionForm({ onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    address: "",
    clientName: "",
    clientDni: "",
    clientPhone: "",
    priority: "medium",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="technical-modal-card">
        <div className="modal-header-technical">
          <h2>📝 NUEVA INSPECCIÓN</h2>
          <button
            onClick={onCancel}
            className="close-btn-technical"
            disabled={loading}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="technical-form">
          <div className="form-group-technical">
            <label>📍 DIRECCIÓN *</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className="technical-input"
              placeholder="Av. Siempre Viva 123"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group-technical">
            <label>👤 CLIENTE *</label>
            <input
              type="text"
              value={formData.clientName}
              onChange={(e) =>
                setFormData({ ...formData, clientName: e.target.value })
              }
              className="technical-input"
              placeholder="Homero Simpson"
              required
              disabled={loading}
            />
          </div>

          <div className="form-row-technical">
            <div className="form-group-technical">
              <label>🆔 DNI</label>
              <input
                type="text"
                value={formData.clientDni}
                onChange={(e) =>
                  setFormData({ ...formData, clientDni: e.target.value })
                }
                className="technical-input"
                placeholder="12345678"
                disabled={loading}
              />
            </div>
            <div className="form-group-technical">
              <label>📞 TELÉFONO</label>
              <input
                type="tel"
                value={formData.clientPhone}
                onChange={(e) =>
                  setFormData({ ...formData, clientPhone: e.target.value })
                }
                className="technical-input"
                placeholder="555-1234"
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group-technical">
            <label>🚨 PRIORIDAD</label>
            <select
              value={formData.priority}
              onChange={(e) =>
                setFormData({ ...formData, priority: e.target.value })
              }
              className="technical-select"
              disabled={loading}
            >
              <option value="low">🟢 BAJA</option>
              <option value="medium">🟡 MEDIA</option>
              <option value="high">🔴 ALTA</option>
            </select>
          </div>

          <div className="form-actions-technical">
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary-technical"
              disabled={loading}
            >
              ❌ CANCELAR
            </button>
            <button
              type="submit"
              className="btn-primary-technical"
              disabled={loading}
            >
              {loading ? "⏳ GUARDANDO..." : "💾 CREAR"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CompletedInspectionView({ inspection, onBack, onExportPDF }) {
  return (
    <div className="completed-inspection-view">
      <header className="view-header-technical">
        <button onClick={onBack} className="back-btn-technical">
          ← VOLVER
        </button>
        <div className="header-info-technical">
          <h1>INSPECCIÓN COMPLETADA</h1>
          <p>
            📍 {inspection.address} | 👤 {inspection.clientName}
          </p>
        </div>
      </header>

      <div className="view-actions-technical">
        <button
          onClick={() => onExportPDF(inspection)}
          className="btn-primary-technical"
        >
          📄 EXPORTAR PDF
        </button>
      </div>

      <div className="view-content">
        {inspection.inspectionData && (
          <>
            <div className="view-section">
              <h3>📋 DATOS</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Inspector:</span>{" "}
                  {inspection.inspector}
                </div>
                <div className="info-item">
                  <span className="info-label">Fecha:</span>{" "}
                  {inspection.completionDate}
                </div>
              </div>
            </div>

            <div className="view-section">
              <h3>🔥 ARTEFACTOS</h3>
              <div className="artefactos-resumen">
                {inspection.inspectionData.artefactos?.map((art, index) => (
                  <div key={index} className="artefacto-resumen">
                    <strong>{art.nombre}</strong> - {art.marca} ({art.potencia})
                    <span className={`estado ${art.estado}`}>
                      {art.estado === "defecto_principal"
                        ? "❌"
                        : art.estado === "defecto_secundario"
                        ? "⚠️"
                        : "✅"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ===== FORMULARIO NAG-226 COMPLETO =====
function InspectionFormNAG226({ inspection, onBack, onSave }) {
  const [currentStep, setCurrentStep] = useState("artefactos");
  const [artefactos, setArtefactos] = useState([]);
  const [showAgregarArtefacto, setShowAgregarArtefacto] = useState(false);
  const [nuevoArtefacto, setNuevoArtefacto] = useState({ tipo: "calefon" });

  const [formData, setFormData] = useState({
    hermeticidad: { resultado: "", observaciones: "" },
    fugas: { resultado: "", observaciones: "" },
    monoxidoCarbono: { ppm: 0, resultado: "" },
    defectosPrincipales: [],
    defectosSecundarios: [],
    observacionesGenerales: "",
  });

  const agregarArtefacto = () => {
    const config = artefactosConfig[nuevoArtefacto.tipo];
    const nuevo = {
      id: Date.now(),
      tipo: nuevoArtefacto.tipo,
      nombre: config.nombre,
      icon: config.icon,
      marca: "",
      potencia: "",
      respuestas: {},
      defectos: [],
    };

    setArtefactos([...artefactos, nuevo]);
    setShowAgregarArtefacto(false);
    setNuevoArtefacto({ tipo: "calefon" });
  };

  const actualizarArtefacto = (artefactoId, campo, valor) => {
    setArtefactos(
      artefactos.map((art) =>
        art.id === artefactoId ? { ...art, [campo]: valor } : art
      )
    );
  };

  const actualizarRespuesta = (artefactoId, preguntaId, valor) => {
    const artefactosActualizados = artefactos.map((art) => {
      if (art.id === artefactoId) {
        const respuestasActualizadas = {
          ...art.respuestas,
          [preguntaId]: valor,
        };

        // Calcular defectos automáticamente
        const defectos = [];
        Object.entries(respuestasActualizadas).forEach(([key, value]) => {
          if (value === "defecto_principal") {
            defectos.push({
              tipo: "principal",
              descripcion: `Defecto en ${key}`,
            });
          } else if (value === "defecto_secundario") {
            defectos.push({
              tipo: "secundario",
              descripcion: `Defecto en ${key}`,
              plazo: 30,
            });
          }
        });

        return { ...art, respuestas: respuestasActualizadas, defectos };
      }
      return art;
    });

    setArtefactos(artefactosActualizados);
  };

  const agregarDefectoPrincipal = () => {
    setFormData({
      ...formData,
      defectosPrincipales: [
        ...formData.defectosPrincipales,
        { descripcion: "", accion: "" },
      ],
    });
  };

  const agregarDefectoSecundario = () => {
    setFormData({
      ...formData,
      defectosSecundarios: [
        ...formData.defectosSecundarios,
        {
          descripcion: "",
          plazo: 30,
          precinto: "",
        },
      ],
    });
  };

  const handleSave = () => {
    // Recolectar todos los defectos
    const todosDefectosPrincipales = [...formData.defectosPrincipales];
    const todosDefectosSecundarios = [...formData.defectosSecundarios];

    artefactos.forEach((artefacto) => {
      artefacto.defectos.forEach((defecto) => {
        if (defecto.tipo === "principal") {
          todosDefectosPrincipales.push(defecto);
        } else {
          todosDefectosSecundarios.push(defecto);
        }
      });
    });

    const data = {
      ...formData,
      artefactos: artefactos,
      defectos: {
        principales: todosDefectosPrincipales,
        secundarios: todosDefectosSecundarios.map((d) => ({
          ...d,
          fechaVencimiento: new Date(
            Date.now() + (d.plazo || 30) * 24 * 60 * 60 * 1000
          )
            .toISOString()
            .split("T")[0],
        })),
      },
    };

    onSave(data);
  };

  const renderStep = () => {
    switch (currentStep) {
      case "artefactos":
        return (
          <div className="step-content-technical">
            <h2>🔥 ARTEFACTOS INSTALADOS</h2>
            <p>Agrega y evalúa todos los artefactos de gas</p>

            <div className="artefactos-grid-technical">
              {artefactos.map((artefacto) => (
                <ArtefactoCard
                  key={artefacto.id}
                  artefacto={artefacto}
                  onUpdate={actualizarArtefacto}
                  onRespuestaChange={actualizarRespuesta}
                />
              ))}

              <div
                className="add-artefacto-card-technical"
                onClick={() => setShowAgregarArtefacto(true)}
              >
                <div className="add-icon-technical">+</div>
                <p>AGREGAR ARTEFACTO</p>
              </div>
            </div>

            <div className="step-actions-technical">
              <button
                onClick={() => setCurrentStep("pruebas")}
                disabled={artefactos.length === 0}
                className="btn-primary-technical"
              >
                CONTINUAR A PRUEBAS →
              </button>
            </div>
          </div>
        );

      case "pruebas":
        return (
          <div className="step-content-technical">
            <h2>🔍 PRUEBAS DE SEGURIDAD</h2>
            <p>Realiza las pruebas requeridas por NAG-226</p>

            <div className="pruebas-grid-technical">
              <div className="prueba-card-technical">
                <h3>PRUEBA DE HERMETICIDAD</h3>
                <select
                  value={formData.hermeticidad.resultado}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hermeticidad: {
                        ...formData.hermeticidad,
                        resultado: e.target.value,
                      },
                    })
                  }
                  className="technical-select"
                >
                  <option value="">SELECCIONAR</option>
                  <option value="aprobado">✅ APROBADO</option>
                  <option value="rechazado">❌ RECHAZADO</option>
                </select>
                <textarea
                  placeholder="Observaciones..."
                  value={formData.hermeticidad.observaciones}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hermeticidad: {
                        ...formData.hermeticidad,
                        observaciones: e.target.value,
                      },
                    })
                  }
                  className="technical-input"
                  rows="3"
                />
              </div>

              <div className="prueba-card-technical">
                <h3>DETECCIÓN DE FUGAS</h3>
                <select
                  value={formData.fugas.resultado}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      fugas: { ...formData.fugas, resultado: e.target.value },
                    })
                  }
                  className="technical-select"
                >
                  <option value="">SELECCIONAR</option>
                  <option value="aprobado">✅ SIN FUGAS</option>
                  <option value="rechazado">❌ FUGAS DETECTADAS</option>
                </select>
                <textarea
                  placeholder="Observaciones..."
                  value={formData.fugas.observaciones}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      fugas: {
                        ...formData.fugas,
                        observaciones: e.target.value,
                      },
                    })
                  }
                  className="technical-input"
                  rows="3"
                />
              </div>

              <div className="prueba-card-technical">
                <h3>MONÓXIDO DE CARBONO (PPM)</h3>
                <input
                  type="number"
                  value={formData.monoxidoCarbono.ppm}
                  onChange={(e) => {
                    const ppm = parseInt(e.target.value) || 0;
                    let resultado = "";
                    if (ppm < 15) resultado = "correcto";
                    else if (ppm >= 15 && ppm <= 30)
                      resultado = "defecto_secundario";
                    else if (ppm > 30) resultado = "defecto_principal";

                    setFormData({
                      ...formData,
                      monoxidoCarbono: { ppm, resultado },
                    });
                  }}
                  placeholder="Ingresar ppm"
                  className="technical-input"
                />
                {formData.monoxidoCarbono.resultado && (
                  <div
                    className={`resultado-indicator-technical ${formData.monoxidoCarbono.resultado}`}
                  >
                    {formData.monoxidoCarbono.resultado === "correcto"
                      ? "✅ CORRECTO"
                      : formData.monoxidoCarbono.resultado ===
                        "defecto_secundario"
                      ? "⚠️ DEFECTO SECUNDARIO"
                      : "❌ DEFECTO PRINCIPAL"}
                  </div>
                )}
              </div>
            </div>

            <div className="step-actions-technical">
              <button
                onClick={() => setCurrentStep("artefactos")}
                className="btn-secondary-technical"
              >
                ← VOLVER
              </button>
              <button
                onClick={() => setCurrentStep("defectos")}
                className="btn-primary-technical"
              >
                CONTINUAR A DEFECTOS →
              </button>
            </div>
          </div>
        );

      case "defectos":
        return (
          <div className="step-content-technical">
            <h2>🚨 DEFECTOS IDENTIFICADOS</h2>
            <p>Registra defectos principales y secundarios</p>

            {/* Defectos automáticos de artefactos */}
            {artefactos.some((art) => art.defectos.length > 0) && (
              <div className="defectos-automaticos-technical">
                <h3>⚡ DEFECTOS DETECTADOS AUTOMÁTICAMENTE</h3>
                {artefactos.map(
                  (artefacto) =>
                    artefacto.defectos.length > 0 && (
                      <div
                        key={artefacto.id}
                        className="defectos-artefacto-technical"
                      >
                        <h4>
                          {artefacto.icon} {artefacto.nombre}
                        </h4>
                        {artefacto.defectos.map((defecto, index) => (
                          <div
                            key={index}
                            className={`defecto-auto-technical ${defecto.tipo}`}
                          >
                            <span>{defecto.descripcion}</span>
                            {defecto.tipo === "secundario" && (
                              <div className="plazo-section-auto">
                                <input
                                  type="number"
                                  placeholder="Plazo (días)"
                                  value={defecto.plazo || 30}
                                  onChange={(e) => {
                                    const nuevosDefectos =
                                      artefacto.defectos.map((d, i) =>
                                        i === index
                                          ? {
                                              ...d,
                                              plazo:
                                                parseInt(e.target.value) || 30,
                                            }
                                          : d
                                      );
                                    const artefactosActualizados =
                                      artefactos.map((a) =>
                                        a.id === artefacto.id
                                          ? { ...a, defectos: nuevosDefectos }
                                          : a
                                      );
                                    setArtefactos(artefactosActualizados);
                                  }}
                                  className="technical-input small"
                                />
                                <input
                                  type="text"
                                  placeholder="N° precinto"
                                  className="technical-input small"
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )
                )}
              </div>
            )}

            <div className="defectos-section-technical">
              <div className="defectos-group-technical">
                <h3>❌ DEFECTOS PRINCIPALES ADICIONALES</h3>
                <button
                  onClick={agregarDefectoPrincipal}
                  className="btn-secondary-technical"
                >
                  + AGREGAR DEFECTO
                </button>
                {formData.defectosPrincipales.map((defecto, index) => (
                  <div key={index} className="defecto-item-technical principal">
                    <input
                      type="text"
                      placeholder="Descripción..."
                      value={defecto.descripcion}
                      onChange={(e) => {
                        const nuevosDefectos = [
                          ...formData.defectosPrincipales,
                        ];
                        nuevosDefectos[index].descripcion = e.target.value;
                        setFormData({
                          ...formData,
                          defectosPrincipales: nuevosDefectos,
                        });
                      }}
                      className="technical-input"
                    />
                  </div>
                ))}
              </div>

              <div className="defectos-group-technical">
                <h3>⚠️ DEFECTOS SECUNDARIOS ADICIONALES</h3>
                <button
                  onClick={agregarDefectoSecundario}
                  className="btn-secondary-technical"
                >
                  + AGREGAR DEFECTO
                </button>
                {formData.defectosSecundarios.map((defecto, index) => (
                  <div
                    key={index}
                    className="defecto-item-technical secundario"
                  >
                    <input
                      type="text"
                      placeholder="Descripción..."
                      value={defecto.descripcion}
                      onChange={(e) => {
                        const nuevosDefectos = [
                          ...formData.defectosSecundarios,
                        ];
                        nuevosDefectos[index].descripcion = e.target.value;
                        setFormData({
                          ...formData,
                          defectosSecundarios: nuevosDefectos,
                        });
                      }}
                      className="technical-input"
                    />
                    <div className="plazo-section">
                      <input
                        type="number"
                        placeholder="Plazo (días)"
                        value={defecto.plazo}
                        onChange={(e) => {
                          const nuevosDefectos = [
                            ...formData.defectosSecundarios,
                          ];
                          nuevosDefectos[index].plazo =
                            parseInt(e.target.value) || 30;
                          setFormData({
                            ...formData,
                            defectosSecundarios: nuevosDefectos,
                          });
                        }}
                        className="technical-input small"
                      />
                      <input
                        type="text"
                        placeholder="N° precinto"
                        value={defecto.precinto}
                        onChange={(e) => {
                          const nuevosDefectos = [
                            ...formData.defectosSecundarios,
                          ];
                          nuevosDefectos[index].precinto = e.target.value;
                          setFormData({
                            ...formData,
                            defectosSecundarios: nuevosDefectos,
                          });
                        }}
                        className="technical-input small"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="step-actions-technical">
              <button
                onClick={() => setCurrentStep("pruebas")}
                className="btn-secondary-technical"
              >
                ← VOLVER
              </button>
              <button
                onClick={() => setCurrentStep("final")}
                className="btn-primary-technical"
              >
                FINALIZAR →
              </button>
            </div>
          </div>
        );

      case "final":
        return (
          <div className="step-content-technical">
            <h2>✅ RESUMEN FINAL</h2>
            <p>Revisa toda la información antes de guardar</p>

            <div className="resumen-section-technical">
              <h3>ARTEFACTOS: {artefactos.length}</h3>
              {artefactos.map((art) => (
                <div key={art.id} className="resumen-artefacto-technical">
                  <h4>
                    {art.icon} {art.nombre}
                  </h4>
                  <div className="artefacto-details-technical">
                    {art.marca && (
                      <p>
                        <strong>Marca:</strong> {art.marca}
                      </p>
                    )}
                    {art.potencia && (
                      <p>
                        <strong>Potencia:</strong> {art.potencia}
                      </p>
                    )}
                  </div>
                  <div
                    className={`defectos-count-technical ${
                      art.defectos.length > 0 ? "con-defectos" : "sin-defectos"
                    }`}
                  >
                    {art.defectos.length} defectos
                  </div>
                </div>
              ))}
            </div>

            <div className="step-actions-technical final-actions-technical">
              <button
                onClick={() => setCurrentStep("defectos")}
                className="btn-secondary-technical"
              >
                ← VOLVER
              </button>
              <button onClick={handleSave} className="btn-success-technical">
                💾 GUARDAR INSPECCIÓN
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="nag226-technical">
      <header className="nag226-header-technical">
        <button onClick={onBack} className="back-btn-technical">
          ← VOLVER
        </button>
        <div className="header-info-technical">
          <h1>FORMULARIO NAG-226</h1>
          <p>
            📍 {inspection.address} | 👤 {inspection.clientName}
          </p>
        </div>
        <div className="step-indicator-technical">
          {["artefactos", "pruebas", "defectos", "final"].map((step, index) => (
            <div
              key={step}
              className={`step-technical ${
                currentStep === step ? "active" : ""
              }`}
            >
              <span>{index + 1}</span>
              <span>{step.toUpperCase()}</span>
            </div>
          ))}
        </div>
      </header>

      <main className="nag226-content-technical">{renderStep()}</main>

      {showAgregarArtefacto && (
        <div className="modal-overlay">
          <div className="technical-modal-card">
            <div className="modal-header-technical">
              <h2>➕ AGREGAR ARTEFACTO</h2>
              <button
                onClick={() => setShowAgregarArtefacto(false)}
                className="close-btn-technical"
              >
                ×
              </button>
            </div>

            <div className="modal-body-technical">
              <div className="form-group-technical">
                <label>TIPO DE ARTEFACTO</label>
                <select
                  value={nuevoArtefacto.tipo}
                  onChange={(e) => setNuevoArtefacto({ tipo: e.target.value })}
                  className="technical-select"
                >
                  {Object.entries(artefactosConfig).map(([key, config]) => (
                    <option key={key} value={key}>
                      {config.icon} {config.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-actions-technical">
                <button
                  onClick={() => setShowAgregarArtefacto(false)}
                  className="btn-secondary-technical"
                >
                  CANCELAR
                </button>
                <button
                  onClick={agregarArtefacto}
                  className="btn-primary-technical"
                >
                  AGREGAR
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== COMPONENTE ARTEFACTO CARD =====
function ArtefactoCard({ artefacto, onUpdate, onRespuestaChange }) {
  const config = artefactosConfig[artefacto.tipo];
  const [marcaPersonalizada, setMarcaPersonalizada] = useState("");
  const [potenciaPersonalizada, setPotenciaPersonalizada] = useState("");

  const handleMarcaChange = (valor) => {
    if (valor === "Otra") {
      onUpdate(artefacto.id, "marca", "");
    } else {
      onUpdate(artefacto.id, "marca", valor);
    }
  };

  const handlePotenciaChange = (valor) => {
    if (valor === "Otra") {
      onUpdate(artefacto.id, "potencia", "");
    } else {
      onUpdate(artefacto.id, "potencia", valor);
    }
  };

  return (
    <div className="artefacto-card-technical">
      <div className="artefacto-header-technical">
        <div className="artefacto-icon-technical">{config.icon}</div>
        <h3>{config.nombre}</h3>
        <div
          className={`defectos-badge-technical ${
            artefacto.defectos.length > 0 ? "con-defectos" : "sin-defectos"
          }`}
        >
          {artefacto.defectos.length} DEFECTOS
        </div>
      </div>

      <div className="artefacto-fields-technical">
        <div className="form-row-technical">
          <div className="form-group-technical">
            <label>MARCA</label>
            <select
              value={artefacto.marca}
              onChange={(e) => handleMarcaChange(e.target.value)}
              className="technical-select"
            >
              {config.preguntas
                .find((p) => p.id === "marca")
                .opciones.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.label}
                  </option>
                ))}
            </select>
            {artefacto.marca === "" && (
              <input
                type="text"
                value={marcaPersonalizada}
                onChange={(e) => {
                  setMarcaPersonalizada(e.target.value);
                  onUpdate(artefacto.id, "marca", e.target.value);
                }}
                className="technical-input"
                placeholder="Especificar marca..."
                style={{ marginTop: "0.5rem" }}
              />
            )}
          </div>
          <div className="form-group-technical">
            <label>POTENCIA</label>
            <select
              value={artefacto.potencia}
              onChange={(e) => handlePotenciaChange(e.target.value)}
              className="technical-select"
            >
              {config.preguntas
                .find((p) => p.id === "potencia")
                .opciones.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.label}
                  </option>
                ))}
            </select>
            {artefacto.potencia === "" && (
              <input
                type="text"
                value={potenciaPersonalizada}
                onChange={(e) => {
                  setPotenciaPersonalizada(e.target.value);
                  onUpdate(artefacto.id, "potencia", e.target.value);
                }}
                className="technical-input"
                placeholder="Especificar potencia..."
                style={{ marginTop: "0.5rem" }}
              />
            )}
          </div>
        </div>
      </div>

      <div className="preguntas-list-technical">
        {config.preguntas
          .filter((p) => !["marca", "potencia"].includes(p.id))
          .map((pregunta) => (
            <div key={pregunta.id} className="pregunta-item-technical">
              <label>{pregunta.pregunta}</label>
              <select
                value={artefacto.respuestas[pregunta.id] || ""}
                onChange={(e) =>
                  onRespuestaChange(artefacto.id, pregunta.id, e.target.value)
                }
                className="technical-select"
              >
                <option value="">SELECCIONAR...</option>
                {pregunta.opciones.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
      </div>
    </div>
  );
}
// ===== COMPONENTE TASK MANAGER =====
function TaskManager({ inspections, users, onAssignTask, onReassignTask }) {
  const [selectedInspector, setSelectedInspector] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("medium");
  const [activeTab, setActiveTab] = useState("assign");

  // Inspecciones no asignadas
  const unassignedInspections = inspections.filter(
    (inspection) => !inspection.isAssigned && inspection.status === "pending"
  );

  // Inspecciones asignadas
  const assignedInspections = inspections.filter(
    (inspection) => inspection.isAssigned && inspection.status === "pending"
  );

  const handleAssignTask = (inspectionId) => {
    if (!selectedInspector) {
      alert("⚠️ Selecciona un inspector primero");
      return;
    }

    onAssignTask({
      inspectionId,
      inspectorId: selectedInspector,
      inspectorName:
        users.find((u) => u.uid === selectedInspector)?.name || "Inspector",
      description: taskDescription || "Inspección de instalaciones de gas",
      dueDate:
        dueDate ||
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
      priority,
    });

    // Reset form
    setTaskDescription("");
    setDueDate("");
    setPriority("medium");
  };

  const handleReassignTask = (inspectionId, newInspectorId) => {
    onReassignTask(inspectionId, newInspectorId);
  };

  return (
    <div className="task-manager">
      <div className="task-manager-header">
        <h3>🎯 GESTIÓN DE TAREAS</h3>
        <div className="task-tabs">
          <button
            className={`task-tab ${activeTab === "assign" ? "active" : ""}`}
            onClick={() => setActiveTab("assign")}
          >
            📋 ASIGNAR NUEVAS
          </button>
          <button
            className={`task-tab ${activeTab === "manage" ? "active" : ""}`}
            onClick={() => setActiveTab("manage")}
          >
            🔄 REASIGNAR
          </button>
        </div>
      </div>

      <div className="task-controls">
        <div className="inspector-selector">
          <label>👤 ASIGNAR A:</label>
          <select
            value={selectedInspector}
            onChange={(e) => setSelectedInspector(e.target.value)}
            className="technical-select"
          >
            <option value="">Seleccionar inspector...</option>
            {users
              .filter((u) => u.role === "inspector")
              .map((user) => (
                <option key={user.uid} value={user.uid}>
                  {user.name} ({user.email})
                </option>
              ))}
          </select>
        </div>

        <div className="task-details">
          <div className="form-group-technical">
            <label>📝 DESCRIPCIÓN DE TAREA</label>
            <input
              type="text"
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Descripción específica de la tarea..."
              className="technical-input"
            />
          </div>

          <div className="form-row-technical">
            <div className="form-group-technical">
              <label>📅 FECHA LÍMITE</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="technical-input"
              />
            </div>
            <div className="form-group-technical">
              <label>🚨 PRIORIDAD</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="technical-select"
              >
                <option value="low">🟢 Baja</option>
                <option value="medium">🟡 Media</option>
                <option value="high">🔴 Alta</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {activeTab === "assign" && (
        <div className="assignable-tasks">
          <h4>📋 INSPECCIONES SIN ASIGNAR ({unassignedInspections.length})</h4>
          {unassignedInspections.length === 0 ? (
            <div className="empty-state">
              <p>No hay inspecciones pendientes de asignación</p>
            </div>
          ) : (
            <div className="inspections-grid">
              {unassignedInspections.map((inspection) => (
                <div key={inspection.id} className="inspection-task-card">
                  <div className="task-card-header">
                    <h5>📍 {inspection.address}</h5>
                    <span className="client-name">{inspection.clientName}</span>
                  </div>
                  <div className="task-card-content">
                    <p>📞 {inspection.clientPhone}</p>
                    <p>🆔 {inspection.clientDni || "Sin DNI"}</p>
                  </div>
                  <div className="task-card-actions">
                    <button
                      onClick={() => handleAssignTask(inspection.id)}
                      className="btn-primary-technical"
                      disabled={!selectedInspector}
                    >
                      🎯 ASIGNAR
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "manage" && (
        <div className="assigned-tasks">
          <h4>🔧 TAREAS ASIGNADAS ({assignedInspections.length})</h4>
          {assignedInspections.length === 0 ? (
            <div className="empty-state">
              <p>No hay tareas asignadas actualmente</p>
            </div>
          ) : (
            <div className="assigned-grid">
              {assignedInspections.map((inspection) => (
                <div key={inspection.id} className="assigned-task-card">
                  <div className="assigned-card-header">
                    <h5>📍 {inspection.address}</h5>
                    <div className="assignment-info">
                      <span className="inspector-name">
                        👤 {inspection.inspector}
                      </span>
                      <span className={`priority-badge ${inspection.priority}`}>
                        {inspection.priority === "high"
                          ? "🔴 ALTA"
                          : inspection.priority === "medium"
                          ? "🟡 MEDIA"
                          : "🟢 BAJA"}
                      </span>
                    </div>
                  </div>
                  <div className="assigned-card-content">
                    <p>👤 {inspection.clientName}</p>
                    <p>📞 {inspection.clientPhone}</p>
                    <p>📅 Vence: {inspection.dueDate}</p>
                  </div>
                  <div className="assigned-card-actions">
                    <select
                      onChange={(e) =>
                        handleReassignTask(inspection.id, e.target.value)
                      }
                      className="technical-select small"
                    >
                      <option value="">Reasignar a...</option>
                      {users
                        .filter(
                          (u) =>
                            u.role === "inspector" &&
                            u.uid !== inspection.inspectorId
                        )
                        .map((user) => (
                          <option key={user.uid} value={user.uid}>
                            {user.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export default App;

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { collection, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import Swal from 'sweetalert2';
import { motion } from 'framer-motion';
import './Admin.css';
import logo1 from '../../assets/logo1.png';
import Loading from '../UI/Loading';
import MobileCard from '../UI/MobileCard';
import Pagination from '../UI/Pagination';
import TruncatedText from '../UI/TruncatedText';
import { usePagination } from '../../hooks/usePagination';

const Admin1 = () => {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [operationLoading, setOperationLoading] = useState({});

  // Ref para el contenedor de la tabla
  const tableContainerRef = useRef(null);

  // Función para hacer scroll horizontal
  const handleScrollRight = () => {
    if (tableContainerRef.current) {
      const container = tableContainerRef.current;
      const scrollAmount = container.clientWidth * 0.7; // Scroll 70% del ancho visible
      container.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleScrollLeft = () => {
    if (tableContainerRef.current) {
      const container = tableContainerRef.current;
      const scrollAmount = container.clientWidth * 0.7;
      container.scrollBy({
        left: -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleScrollToStart = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTo({
        left: 0,
        behavior: 'smooth'
      });
    }
  };

  const handleScrollToEnd = () => {
    if (tableContainerRef.current) {
      const container = tableContainerRef.current;
      container.scrollTo({
        left: container.scrollWidth,
        behavior: 'smooth'
      });
    }
  };

  const fetchSolicitudes = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching solicitudes...');
      const querySnapshot = await getDocs(collection(db, 'mayoristaar'));
      const solicitudesData = querySnapshot.docs
        .map(doc => ({ 
          id: doc.id, // Usar el ID real de Firebase
          firebaseId: doc.id, // Guardar también como firebaseId para debugging
          ...doc.data() 
        }))
        .filter(solicitud => solicitud.estado === 1);
      
      console.log('📦 Fetched accepted solicitudes:', solicitudesData.length);
      
      // Debug específico para lau_arca@hotmail.com
      const lauraSolicitudes = solicitudesData.filter(s => s.usuarios === 'lau_arca@hotmail.com');
      console.log('🔍 Laura solicitudes encontradas:', lauraSolicitudes.length);
      
      lauraSolicitudes.forEach((sol, index) => {
        console.log(`👤 Laura solicitud ${index + 1}:`, {
          firebaseId: sol.firebaseId,
          id: sol.id,
          idcliente: sol.idcliente,
          usuarios: sol.usuarios,
          vendedor: sol.vendedor,
          estado: sol.estado,
          razonsocial: sol.razonsocial
        });
      });
      
      setSolicitudes(solicitudesData);
    } catch (error) {
      console.error('❌ Error fetching solicitudes:', error);
      Swal.fire('Error', 'Error al cargar las solicitudes', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const setOperationLoadingState = (idcliente, isLoading) => {
    setOperationLoading(prev => ({
      ...prev,
      [idcliente]: isLoading
    }));
  };

  const handleCargado = async (idcliente) => {
    try {
      setOperationLoadingState(idcliente, true);
      
      const querySnapshot = await getDocs(collection(db, 'mayoristaar'));
      const solicitudRef = querySnapshot.docs.find(doc => doc.data().idcliente === idcliente).ref;
      await updateDoc(solicitudRef, { cargado: 1 });
      
      // Toast notification
      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.addEventListener('mouseenter', Swal.stopTimer)
          toast.addEventListener('mouseleave', Swal.resumeTimer)
        }
      });
      
      Toast.fire({
        icon: 'success',
        title: 'Solicitud marcada como cargada'
      });
      
      await fetchSolicitudes();
    } catch (error) {
      console.error("Error updating 'cargado' field: ", error);
      Swal.fire('Error', 'Hubo un problema al marcar como cargado.', 'error');
    } finally {
      setOperationLoadingState(idcliente, false);
    }
  };

  const handleSetVendedor = async (idcliente, vendedor) => {
    try {
      setOperationLoadingState(idcliente, true);
      
      console.log('=== INICIO ASIGNACIÓN VENDEDOR ===');
      console.log('Asignando vendedor:', { idcliente, vendedor });
      
      // Buscar directamente por idcliente en Firebase
      const querySnapshot = await getDocs(collection(db, 'mayoristaar'));
      
      // Encontrar TODOS los documentos con este idcliente
      const documentosConIdcliente = querySnapshot.docs.filter(doc => 
        doc.data().idcliente === idcliente
      );
      
      console.log(`📋 Documentos encontrados con idcliente ${idcliente}:`, documentosConIdcliente.length);
      
      documentosConIdcliente.forEach((doc, index) => {
        console.log(`Documento ${index + 1}:`, {
          firebaseId: doc.id,
          idcliente: doc.data().idcliente,
          usuarios: doc.data().usuarios,
          vendedor: doc.data().vendedor,
          estado: doc.data().estado
        });
      });
      
      if (documentosConIdcliente.length === 0) {
        throw new Error(`No se encontró ningún documento con idcliente: ${idcliente}`);
      }
      
      // Si hay múltiples, usar el que está en estado 1 (aprobado)
      const solicitudDoc = documentosConIdcliente.find(doc => doc.data().estado === 1) || documentosConIdcliente[0];
      
      console.log('✅ Documento seleccionado para actualizar:', {
        firebaseId: solicitudDoc.id,
        idcliente: solicitudDoc.data().idcliente,
        estado: solicitudDoc.data().estado
      });
      
      // Actualizar el documento
      console.log('Actualizando documento con vendedor:', vendedor);
      await updateDoc(solicitudDoc.ref, { vendedor });
      
      console.log('✅ Documento actualizado en Firebase');
      
      // Verificar inmediatamente si se guardó
      const verificacionSnapshot = await getDocs(collection(db, 'mayoristaar'));
      const docVerificado = verificacionSnapshot.docs.find(doc => doc.id === solicitudDoc.id);
      if (docVerificado) {
        console.log('🔍 Verificación post-actualización:', {
          vendedor: docVerificado.data().vendedor,
          firebaseId: docVerificado.id
        });
      }
      
      // Actualizar el estado local por idcliente
      setSolicitudes(prev => prev.map(sol => 
        sol.idcliente === idcliente 
          ? { ...sol, vendedor }
          : sol
      ));
      
      // Toast notification
      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.addEventListener('mouseenter', Swal.stopTimer)
          toast.addEventListener('mouseleave', Swal.resumeTimer)
        }
      });
      
      Toast.fire({
        icon: 'success',
        title: vendedor ? `Vendedor ${vendedor} asignado` : 'Vendedor removido'
      });
      
      console.log('=== FIN ASIGNACIÓN VENDEDOR ===');
      
    } catch (error) {
      console.error("❌ Error updating 'vendedor' field: ", error);
      Swal.fire('Error', `Hubo un problema al asignar el vendedor: ${error.message}`, 'error');
    } finally {
      setOperationLoadingState(idcliente, false);
    }
  };

  // Filtrado y búsqueda
  const filteredSolicitudes = useMemo(() => {
    let filtered = solicitudes || []; // Asegurar que tenemos un array

    // Filtro de búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(solicitud =>
        solicitud.usuarios?.toLowerCase().includes(term) ||
        solicitud.razonsocial?.toLowerCase().includes(term) ||
        solicitud.cuit?.toString().includes(term) ||
        solicitud.nombre?.toLowerCase().includes(term) ||
        solicitud.apellido?.toLowerCase().includes(term) ||
        solicitud.fantasia?.toLowerCase().includes(term) ||
        solicitud.provincia?.toLowerCase().includes(term) ||
        solicitud.telefono?.toLowerCase().includes(term) ||
        solicitud.vendedor?.toLowerCase().includes(term)
      );
    }

    // Filtro de estado de carga
    if (statusFilter === 'loaded') {
      filtered = filtered.filter(solicitud => solicitud.cargado === 1);
    } else if (statusFilter === 'pending') {
      filtered = filtered.filter(solicitud => solicitud.cargado === 0 || !solicitud.cargado);
    }

    // Ordenar: pendientes primero, luego cargados
    return filtered.sort((a, b) => (a.cargado || 0) - (b.cargado || 0));
  }, [solicitudes, searchTerm, statusFilter]);

  // Detectar si necesita scroll
  useEffect(() => {
    const checkScrollNeeded = () => {
      if (tableContainerRef.current) {
        const container = tableContainerRef.current;
        const needsScroll = container.scrollWidth > container.clientWidth;
      }
    };

    checkScrollNeeded();
    window.addEventListener('resize', checkScrollNeeded);
    return () => window.removeEventListener('resize', checkScrollNeeded);
  }, [filteredSolicitudes]);

  // Paginación - Asegurar que tenemos datos válidos
  const pagination = usePagination(filteredSolicitudes || [], 25);

  // Estadísticas
  const stats = useMemo(() => {
    const solicitudesArray = solicitudes || [];
    const total = solicitudesArray.length;
    const pending = solicitudesArray.filter(s => s.cargado === 0 || !s.cargado).length;
    const loaded = solicitudesArray.filter(s => s.cargado === 1).length;
    return { total, pending, loaded };
  }, [solicitudes]);

  if (loading) {
    return <Loading />;
  }

  return (
    <motion.div 
      className="admin-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="admin-header">
        <div className="header-content">
          <img src={logo1} alt="Logo" className="logo1" />
          <h1 className="page-title">Solicitudes Aceptadas</h1>
        </div>

        {/* Filters */}
        <div className="filters-container">
          <div className="filters-row">
            <div className="search-box">
              <input
                type="text"
                placeholder="Buscar por email, CUIT, razón social, nombre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-select">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="status-filter"
              >
                <option value="all">Todos</option>
                <option value="pending">Pendientes de cargar</option>
                <option value="loaded">Cargados</option>
              </select>
            </div>
          </div>

          {/* Controles de navegación de tabla */}
          <div className="table-navigation">
            <span className="table-nav-label">Navegación de tabla:</span>
            <div className="table-nav-buttons">
              <button onClick={handleScrollToStart} className="btn btn-sm btn-outline" title="Ir al inicio">
                ⇤ Inicio
              </button>
              <button onClick={handleScrollLeft} className="btn btn-sm btn-outline" title="Scroll izquierda">
                ← Anterior
              </button>
              <button onClick={handleScrollRight} className="btn btn-sm btn-outline" title="Scroll derecha">
                Siguiente →
              </button>
              <button onClick={handleScrollToEnd} className="btn btn-sm btn-outline" title="Ir al final">
                Final ⇥
              </button>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="summary-stats">
            <div className="stat-item">
              <span className="stat-label">Total:</span>
              <span className="stat-value">{stats.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pendientes:</span>
              <span className="stat-value pending">{stats.pending}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Cargados:</span>
              <span className="stat-value approved">{stats.loaded}</span>
            </div>
          </div>
        </div>
      </div>
      {/* Desktop Table View */}
      <div className="table-container desktop-view" ref={tableContainerRef}>
        <table className="table">
          <thead>
            <tr>
              <th>Estado</th>
              <th>Email</th>
              <th>CUIT</th>
              <th>Razón Social</th>
              <th>Nombre</th>
              <th>Fantasía</th>
              <th>Apellido</th>
              <th>Provincia</th>
              <th>Teléfono</th>
              <th>Observación</th>
              <th>Fecha Aprobación</th>
              <th>Vendedor</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pagination.currentItems?.map(solicitud => (
              <motion.tr 
                key={solicitud.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                style={{
                  backgroundColor: solicitud.cargado === 1 ? 'var(--success-light)' : 'var(--white)'
                }}
              >
                <td>
                  <span className={`badge ${solicitud.cargado === 1 ? 'badge-approved' : 'badge-pending'}`}>
                    {solicitud.cargado === 1 ? 'Cargado' : 'Pendiente'}
                  </span>
                </td>
                <td className="email-cell">{solicitud.usuarios}</td>
                <td>{solicitud.cuit}</td>
                <td title={solicitud.razonsocial}>
                  {solicitud.razonsocial}
                </td>
                <td>{solicitud.nombre}</td>
                <td title={solicitud.fantasia}>
                  {solicitud.fantasia}
                </td>
                <td>{solicitud.apellido}</td>
                <td>{solicitud.provincia}</td>
                <td>{solicitud.telefono}</td>
                <td>
                  <TruncatedText text={solicitud.observacion} maxLength={80} />
                </td>
                <td>
                  {solicitud.fechaAprobacion ? 
                    new Date(solicitud.fechaAprobacion).toLocaleDateString() : 
                    'N/A'
                  }
                </td>
                <td>
                  <select
                    value={solicitud.vendedor || ''}
                    onChange={(e) => handleSetVendedor(solicitud.idcliente, e.target.value)}
                    className="btn btn-outline"
                    disabled={operationLoading[solicitud.idcliente]}
                  >
                    <option value="">Seleccionar</option>
                    <option value="MATIAS">MATIAS</option>
                    <option value="LAURA">LAURA</option>
                    <option value="JOSE">JOSE</option>
                    <option value="JIMENA">JIMENA</option>
                  </select>
                </td>
                <td className="actions-cell">
                  <div className="action-buttons">
                    {solicitud.cargado === 0 && (
                      <button 
                        className="btn btn-success"
                        onClick={() => handleCargado(solicitud.idcliente)}
                        disabled={operationLoading[solicitud.idcliente]}
                      >
                        {operationLoading[solicitud.idcliente] ? (
                          <Loading size="sm" />
                        ) : (
                          'Marcar Cargado'
                        )}
                      </button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards View */}
      <div className="mobile-cards-container mobile-view">
        {pagination.currentItems?.map(solicitud => (
          <MobileCard 
            key={solicitud.id}
            status={solicitud.cargado === 1 ? 'approved' : 'pending'}
            data={{
              id: solicitud.id,
              email: solicitud.usuarios,
              cuit: solicitud.cuit,
              razonsocial: solicitud.razonsocial,
              nombre: solicitud.nombre,
              fantasia: solicitud.fantasia,
              apellido: solicitud.apellido,
              provincia: solicitud.provincia,
              telefono: solicitud.telefono,
              observacion: solicitud.observacion,
              fechaAprobacion: solicitud.fechaAprobacion ? 
                new Date(solicitud.fechaAprobacion).toLocaleDateString() : 
                'N/A',
              vendedor: solicitud.vendedor || 'Sin asignar',
              estado: solicitud.cargado === 1 ? 'Cargado' : 'Pendiente'
            }}
            actions={
              <div className="mobile-card-actions">
                <select
                  value={solicitud.vendedor || ''}
                  onChange={(e) => handleSetVendedor(solicitud.idcliente, e.target.value)}
                  className="btn btn-outline mobile-btn"
                  disabled={operationLoading[solicitud.idcliente]}
                >
                  <option value="">Seleccionar Vendedor</option>
                  <option value="MATIAS">MATIAS</option>
                  <option value="LAURA">LAURA</option>
                  <option value="JOSE">JOSE</option>
                  <option value="JIMENA">JIMENA</option>
                </select>
                {solicitud.cargado === 0 && (
                  <button 
                    className="btn btn-success mobile-btn"
                    onClick={() => handleCargado(solicitud.idcliente)}
                    disabled={operationLoading[solicitud.idcliente]}
                  >
                    {operationLoading[solicitud.idcliente] ? (
                      <Loading size="sm" />
                    ) : (
                      'Marcar Cargado'
                    )}
                  </button>
                )}
              </div>
            }
          />
        ))}
      </div>

      {/* Empty State */}
      {(!filteredSolicitudes || filteredSolicitudes.length === 0) && !loading && (
        <div className="mobile-empty-state">
          <h3>No se encontraron solicitudes</h3>
          <p>No hay solicitudes que coincidan con los filtros seleccionados.</p>
        </div>
      )}

      {/* Pagination */}
      {filteredSolicitudes && filteredSolicitudes.length > 0 && (
        <Pagination 
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setCurrentPage}
          totalItems={filteredSolicitudes.length}
          itemsPerPage={pagination.itemsPerPage}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
        />
      )}
    </motion.div>
  );
};

export default Admin1;
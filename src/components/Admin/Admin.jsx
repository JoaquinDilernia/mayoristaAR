import React, { useEffect, useState, useMemo, useRef } from 'react';
import { collection, getDocs, updateDoc, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import Swal from 'sweetalert2';
import { LoadingSpinner, TableSkeleton } from '../UI/Loading';
import { MobileCardList } from '../UI/MobileCard';
import Pagination from '../UI/Pagination';
import { TruncatedText } from '../UI/TruncatedText';
import { usePagination } from '../../hooks/usePagination';
import './Admin.css';
import logo1 from '../../assets/logo1.png';

const Admin = () => {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isProcessing, setIsProcessing] = useState({});
  const tableContainerRef = useRef(null);

  const fetchSolicitudes = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'mayoristaar'));
      const solicitudesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      console.log('Fetched solicitudes:', solicitudesData);
      setSolicitudes(solicitudesData);
    } catch (error) {
      console.error('Error fetching solicitudes:', error);
      Swal.fire('Error', 'Error al cargar las solicitudes', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const handleApprove = async (idcliente) => {
    try {
      setIsProcessing(prev => ({ ...prev, [idcliente]: 'approving' }));
      console.log(`Aprobando solicitud con ID Cliente: ${idcliente}`);
      const q = query(collection(db, 'mayoristaar'), where('idcliente', '==', idcliente));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const solicitudRef = querySnapshot.docs[0].ref;
        const fechaAprobacion = new Date().toISOString();
        await updateDoc(solicitudRef, { estado: 1, fechaAprobacion });
        console.log('Documento actualizado:', solicitudRef);
        
        // Toast success más sutil
        Swal.fire({
          icon: 'success',
          title: '¡Aprobado!',
          text: 'La solicitud ha sido aprobada',
          timer: 2000,
          showConfirmButton: false,
          toast: true,
          position: 'top-end'
        });
        
        fetchSolicitudes();
      } else {
        Swal.fire('Error', 'No se encontró la solicitud.', 'error');
      }
    } catch (error) {
      console.error("Error approving document: ", error);
      Swal.fire('Error', 'Hubo un problema al aprobar la solicitud.', 'error');
    } finally {
      setIsProcessing(prev => ({ ...prev, [idcliente]: null }));
    }
  };

  const handleReject = async (idcliente) => {
    try {
      setIsProcessing(prev => ({ ...prev, [idcliente]: 'rejecting' }));
      console.log(`Rechazando solicitud con ID Cliente: ${idcliente}`);
      const q = query(collection(db, 'mayoristaar'), where('idcliente', '==', idcliente));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const solicitudRef = querySnapshot.docs[0].ref;
        const fechaRechazo = new Date().toISOString();
        await updateDoc(solicitudRef, { estado: 2, fechaRechazo });
        console.log('Documento actualizado:', solicitudRef);
        
        Swal.fire({
          icon: 'info',
          title: 'Rechazado',
          text: 'La solicitud ha sido rechazada',
          timer: 2000,
          showConfirmButton: false,
          toast: true,
          position: 'top-end'
        });
        
        fetchSolicitudes();
      } else {
        Swal.fire('Error', 'No se encontró la solicitud.', 'error');
      }
    } catch (error) {
      console.error("Error rejecting document: ", error);
      Swal.fire('Error', 'Hubo un problema al rechazar la solicitud.', 'error');
    } finally {
      setIsProcessing(prev => ({ ...prev, [idcliente]: null }));
    }
  };

  // Filtros y búsqueda
  const filteredSolicitudes = useMemo(() => {
    let filtered = solicitudes || []; // Asegurar que tenemos un array

    // Filtro por término de búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(solicitud => 
        solicitud.usuarios?.toLowerCase().includes(term) ||
        solicitud.cuit?.toString().includes(term) ||
        solicitud.razonsocial?.toLowerCase().includes(term) ||
        solicitud.nombre?.toLowerCase().includes(term) ||
        solicitud.apellido?.toLowerCase().includes(term) ||
        solicitud.provincia?.toLowerCase().includes(term) ||
        solicitud.telefono?.toLowerCase().includes(term) ||
        solicitud.fantasia?.toLowerCase().includes(term)
      );
    }

    // Filtro por estado
    if (statusFilter !== 'all') {
      const statusValue = statusFilter === 'pending' ? 0 : statusFilter === 'approved' ? 1 : 2;
      filtered = filtered.filter(solicitud => solicitud.estado === statusValue);
    }

    // Ordenar: pendientes primero, luego aprobados, luego rechazados
    return filtered.sort((a, b) => a.estado - b.estado);
  }, [solicitudes, searchTerm, statusFilter]);

  // Funciones de scroll
  const handleScrollRight = () => {
    if (tableContainerRef.current) {
      const container = tableContainerRef.current;
      const scrollAmount = container.clientWidth * 0.8;
      container.scrollTo({
        left: container.scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleScrollLeft = () => {
    if (tableContainerRef.current) {
      const container = tableContainerRef.current;
      const scrollAmount = container.clientWidth * 0.8;
      container.scrollTo({
        left: container.scrollLeft - scrollAmount,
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

  // Paginación
  const pagination = usePagination(filteredSolicitudes || [], 25);
  
  // Reset pagination cuando cambian los filtros
  useEffect(() => {
    pagination.resetPage();
  }, [searchTerm, statusFilter]);

  const getRowClassName = (solicitud) => {
    if (solicitud.estado === 0) return 'row-pending';
    if (solicitud.estado === 1) return 'row-approved';
    if (solicitud.estado === 2) return 'row-rejected';
    return '';
  };

  const getStatusBadge = (estado) => {
    const baseStyle = {
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '11px',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.02em',
      textAlign: 'center',
      minWidth: '70px',
      maxWidth: '90px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    };

    if (estado === 0) return <span style={{...baseStyle, backgroundColor: '#fff3cd', color: '#856404'}}>Pendiente</span>;
    if (estado === 1) return <span style={{...baseStyle, backgroundColor: '#d1edff', color: '#0c5460'}}>Aprobado</span>;
    if (estado === 2) return <span style={{...baseStyle, backgroundColor: '#f8d7da', color: '#721c24'}}>Rechazado</span>;
    return null;
  };

  return (
    <div className="admin-container">
      {/* Header */}
      <div className="admin-header">
        <div className="header-content">
          <img src={logo1} alt="Logo" className="logo1" />
          <h1 className="page-title">Gestión de Solicitudes</h1>
        </div>
      </div>

      {/* Filters y Search */}
      <div className="filters-container card">
        <div className="card-body">
          <div className="filters-row">
            <div className="search-box">
              <input
                type="text"
                placeholder="Buscar por email, CUIT, nombre, provincia..."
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
                <option value="all">Todos los estados</option>
                <option value="pending">Pendientes</option>
                <option value="approved">Aprobados</option>
                <option value="rejected">Rechazados</option>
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
        </div>
      </div>

      {/* Tabla */}
      {loading ? (
        <TableSkeleton rows={8} columns={11} />
      ) : (
        <>
          {/* Vista Desktop - Tabla */}
          <div className="table-section">
            <div className="table-container" ref={tableContainerRef}>
              <table className="table" style={{tableLayout: 'fixed', width: '100%'}}>
              <colgroup>
                <col style={{width: '100px'}} />
                <col style={{width: '300px'}} />
                <col style={{width: '100px'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
                <col style={{width: 'auto'}} />
              </colgroup>
              <thead>
                <tr>
                  <th style={{width: '100px', minWidth: '100px', maxWidth: '100px', padding: '8px 4px', fontSize: '12px', textAlign: 'center'}}>Estado</th>
                  <th>Email</th>
                  <th style={{width: '100px', minWidth: '100px', maxWidth: '100px', padding: '8px 4px', fontSize: '12px'}}>CUIT</th>
                  <th>Razón Social</th>
                  <th>Nombre</th>
                  <th className="hidden-mobile">Fantasía</th>
                  <th className="hidden-mobile">Apellido</th>
                  <th className="hidden-mobile">Provincia</th>
                  <th className="hidden-mobile">Teléfono</th>
                  <th className="hidden-mobile">Redes</th>
                  <th className="hidden-mobile">Dirección</th>
                  <th className="hidden-mobile">Observación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {(pagination.currentItems?.length || 0) === 0 ? (
                  <tr>
                    <td colSpan="13" className="text-center">
                      {searchTerm || statusFilter !== 'all' 
                        ? 'No se encontraron solicitudes con los filtros aplicados' 
                        : 'No hay solicitudes disponibles'
                      }
                    </td>
                  </tr>
                ) : (
                  pagination.currentItems.map(solicitud => (
                    <tr key={solicitud.id} className={getRowClassName(solicitud)}>
                      <td style={{width: '100px', minWidth: '100px', maxWidth: '100px', padding: '8px 4px', fontSize: '11px', textAlign: 'center'}}>{getStatusBadge(solicitud.estado)}</td>
                      <td className="email-cell" title={solicitud.usuarios}>
                        {solicitud.usuarios}
                      </td>
                      <td style={{width: '100px', minWidth: '100px', maxWidth: '100px', padding: '8px 4px', fontSize: '12px'}} title={solicitud.cuit}>
                        {solicitud.cuit}
                      </td>
                      <td title={solicitud.razonsocial}>
                        {solicitud.razonsocial}
                      </td>
                      <td title={solicitud.nombre}>
                        {solicitud.nombre}
                      </td>
                      <td className="hidden-mobile text-truncate" title={solicitud.fantasia}>
                        {solicitud.fantasia}
                      </td>
                      <td className="hidden-mobile text-truncate" title={solicitud.apellido}>
                        {solicitud.apellido}
                      </td>
                      <td className="hidden-mobile text-truncate" title={solicitud.provincia}>
                        {solicitud.provincia}
                      </td>
                      <td className="hidden-mobile text-truncate" title={solicitud.telefono}>
                        {solicitud.telefono}
                      </td>
                      <td className="hidden-mobile text-truncate" title={solicitud.redes}>
                        {solicitud.redes}
                      </td>
                      <td className="hidden-mobile text-truncate" title={solicitud.entrega}>
                        {solicitud.entrega}
                      </td>
                      <td className="hidden-mobile">
                        <TruncatedText text={solicitud.observacion} maxLength={60} />
                      </td>
                      <td>
                        <div className="actions-cell">
                          {solicitud.estado === 0 && (
                            <div className="action-buttons">
                              <button 
                                className="btn btn-success btn-sm"
                                onClick={() => handleApprove(solicitud.idcliente)}
                                disabled={isProcessing[solicitud.idcliente]}
                              >
                                {isProcessing[solicitud.idcliente] === 'approving' ? (
                                  <LoadingSpinner size="sm" />
                                ) : (
                                  '✓ Aprobar'
                                )}
                              </button>
                              <button 
                                className="btn btn-error btn-sm"
                                onClick={() => handleReject(solicitud.idcliente)}
                                disabled={isProcessing[solicitud.idcliente]}
                              >
                                {isProcessing[solicitud.idcliente] === 'rejecting' ? (
                                  <LoadingSpinner size="sm" />
                                ) : (
                                  '✕ Rechazar'
                                )}
                              </button>
                            </div>
                          )}
                          {solicitud.estado !== 0 && (
                            <div className="id-display">
                              <small>ID: {solicitud.idcliente}</small>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          </div>

          {/* Vista Mobile - Tarjetas */}
          <div className="mobile-cards-container">
            <MobileCardList
              solicitudes={pagination.currentItems}
              isProcessing={isProcessing}
              handleApprove={handleApprove}
              handleReject={handleReject}
              getStatusBadge={getStatusBadge}
            />
          </div>
        </>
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
    </div>
  );
};

export default Admin;
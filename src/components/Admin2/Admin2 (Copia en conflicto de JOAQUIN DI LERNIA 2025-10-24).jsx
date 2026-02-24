import React, { useEffect, useState, useMemo, useRef } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { motion } from 'framer-motion';
import './Admin2.css';
import logo1 from '../../assets/logo1.png';
import Loading from '../UI/Loading';
import MobileCard from '../UI/MobileCard';
import Pagination from '../UI/Pagination';
import TruncatedText from '../UI/TruncatedText';
import { usePagination } from '../../hooks/usePagination';

const Admin2 = () => {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [rowColors, setRowColors] = useState({});
  const [showScrollHint, setShowScrollHint] = useState(false);
  const tableContainerRef = useRef(null);

  const fetchSolicitudes = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'mayoristaar'));
      const solicitudesData = querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(solicitud => solicitud.estado === 2)
        .sort((a, b) => new Date(b.fechaRechazo) - new Date(a.fechaRechazo));
      
      setSolicitudes(solicitudesData);
    } catch (error) {
      console.error('Error fetching solicitudes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const pintarFila = (id, color) => {
    setRowColors(prev => ({ ...prev, [id]: color }));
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
        solicitud.provincia?.toLowerCase().includes(term) ||
        solicitud.telefono?.toLowerCase().includes(term) ||
        solicitud.observacion?.toLowerCase().includes(term)
      );
    }

    return filtered.sort((a, b) => new Date(b.fechaRechazo) - new Date(a.fechaRechazo));
  }, [solicitudes, searchTerm]);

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
        setShowScrollHint(needsScroll);
      }
    };

    checkScrollNeeded();
    window.addEventListener('resize', checkScrollNeeded);
    return () => window.removeEventListener('resize', checkScrollNeeded);
  }, [filteredSolicitudes]);

  // Paginación - Asegurar que tenemos datos válidos
  const pagination = usePagination(filteredSolicitudes || [], 10);

  // Estadísticas
  const stats = useMemo(() => {
    const solicitudesArray = solicitudes || [];
    const total = solicitudesArray.length;
    const withColors = Object.keys(rowColors).length;
    const recentRejects = solicitudesArray.filter(s => {
      if (!s.fechaRechazo) return false;
      const rejectionDate = new Date(s.fechaRechazo);
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      return rejectionDate >= lastWeek;
    }).length;
    
    return { total, withColors, recentRejects };
  }, [solicitudes, rowColors]);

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
          <h1 className="page-title">Solicitudes Rechazadas</h1>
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
          </div>

          {/* Summary Stats */}
          <div className="summary-stats">
            <div className="stat-item">
              <span className="stat-label">Total Rechazados:</span>
              <span className="stat-value rejected">{stats.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Marcados:</span>
              <span className="stat-value">{stats.withColors}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Última semana:</span>
              <span className="stat-value pending">{stats.recentRejects}</span>
            </div>
          </div>
        </div>
      </div>
      {/* Desktop Table View */}
      <div className="table-section">
        {/* Controles de navegación de tabla */}
        <div className="table-navigation">
          <button 
            onClick={handleScrollToStart}
            className="nav-btn"
            aria-label="Ir al inicio"
          >
            ⮜⮜
          </button>
          <button 
            onClick={handleScrollLeft}
            className="nav-btn"
            aria-label="Scroll izquierda"
          >
            ⮜
          </button>
          <button 
            onClick={handleScrollRight}
            className="nav-btn"
            aria-label="Scroll derecha"
          >
            ⮞
          </button>
          <button 
            onClick={handleScrollToEnd}
            className="nav-btn"
            aria-label="Ir al final"
          >
            ⮞⮞
          </button>
        </div>
        
        <div className="table-container desktop-view" ref={tableContainerRef}>
          {showScrollHint && (
            <button 
              className="scroll-hint-button"
              onClick={handleScrollRight}
              aria-label="Hacer scroll para ver más contenido"
            >
              ⮞
            </button>
          )}
          
          <table className="table">
          <thead>
            <tr>
              <th>Email</th>
              <th>CUIT</th>
              <th>Razón Social</th>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Provincia</th>
              <th>Teléfono</th>
              <th>Observación</th>
              <th>Fecha de Rechazo</th>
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
                  backgroundColor:
                    rowColors[solicitud.id] === 'green'
                      ? 'var(--success-light)'
                      : rowColors[solicitud.id] === 'yellow'
                      ? 'var(--warning-light)'
                      : 'var(--white)'
                }}
              >
                <td style={{whiteSpace: 'pre', maxWidth: 250, overflowX: 'auto'}}>{solicitud.usuarios}</td>
                <td style={{whiteSpace: 'pre', maxWidth: 150, overflowX: 'auto'}}>{solicitud.cuit}</td>
                <td style={{whiteSpace: 'pre', maxWidth: 250, overflowX: 'auto'}}>{solicitud.razonsocial}</td>
                <td style={{whiteSpace: 'pre', maxWidth: 150, overflowX: 'auto'}}>{solicitud.nombre}</td>
                <td style={{whiteSpace: 'pre', maxWidth: 150, overflowX: 'auto'}}>{solicitud.apellido}</td>
                <td style={{whiteSpace: 'pre', maxWidth: 150, overflowX: 'auto'}}>{solicitud.provincia}</td>
                <td style={{whiteSpace: 'pre', maxWidth: 150, overflowX: 'auto'}}>{solicitud.telefono}</td>
                <td style={{whiteSpace: 'pre', maxWidth: 250, overflowX: 'auto'}}>{solicitud.observacion}</td>
                <td style={{whiteSpace: 'pre', maxWidth: 180, overflowX: 'auto'}}>
                  {solicitud.fechaRechazo ? 
                    new Date(solicitud.fechaRechazo).toLocaleDateString() : 
                    'N/A'
                  }
                </td>
                <td className="actions-cell">
                  <div className="action-buttons">
                    <button
                      className="btn btn-success"
                      onClick={() => pintarFila(solicitud.id, 'green')}
                      title="Marcar como revisado"
                    >
                      ✓ Verde
                    </button>
                    <button
                      className="btn btn-warning"
                      onClick={() => pintarFila(solicitud.id, 'yellow')}
                      title="Marcar para seguimiento"
                    >
                      ⚠ Amarillo
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* Mobile Cards View */}
      <div className="mobile-cards-container mobile-view">
        {pagination.currentItems?.map(solicitud => (
          <MobileCard 
            key={solicitud.id}
            status="rejected"
            data={{
              id: solicitud.id,
              email: solicitud.usuarios,
              cuit: solicitud.cuit,
              razonsocial: solicitud.razonsocial,
              nombre: solicitud.nombre,
              apellido: solicitud.apellido,
              provincia: solicitud.provincia,
              telefono: solicitud.telefono,
              observacion: solicitud.observacion,
              fechaRechazo: solicitud.fechaRechazo ? 
                new Date(solicitud.fechaRechazo).toLocaleDateString() : 
                'N/A',
              estado: 'Rechazado'
            }}
            style={{
              backgroundColor:
                rowColors[solicitud.id] === 'green'
                  ? 'var(--success-light)'
                  : rowColors[solicitud.id] === 'yellow'
                  ? 'var(--warning-light)'
                  : undefined
            }}
            actions={
              <div className="mobile-card-actions">
                <button
                  className="btn btn-success mobile-btn"
                  onClick={() => pintarFila(solicitud.id, 'green')}
                >
                  ✓ Marcar Verde
                </button>
                <button
                  className="btn btn-warning mobile-btn"
                  onClick={() => pintarFila(solicitud.id, 'yellow')}
                >
                  ⚠ Marcar Amarillo
                </button>
              </div>
            }
          />
        ))}
      </div>

      {/* Empty State */}
      {(!filteredSolicitudes || filteredSolicitudes.length === 0) && !loading && (
        <div className="mobile-empty-state">
          <h3>No se encontraron solicitudes rechazadas</h3>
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

export default Admin2;
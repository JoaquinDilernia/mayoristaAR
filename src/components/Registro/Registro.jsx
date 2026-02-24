import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import Swal from 'sweetalert2';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaUser, FaBuilding, FaEnvelope, FaPhone, FaMapMarkerAlt, FaInstagram, FaEdit, FaStore } from 'react-icons/fa';
import logo from '../../assets/logo.png';
import './Registro.css';

const Registro = () => {
  const navigate = useNavigate();

  const [usuarios, setUsiariosl] = useState('');
  const [cuit, setCuit] = useState('');
  const [razonsocial, setRazonSocial] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [provincia, setProvincia] = useState('');
  const [telefono, setTelefono] = useState('');
  const [observacion, setObservacion] = useState('');
  const [fantasia, setFantasia] = useState('');
  const [redes, setRedes] = useState('');
  const [entrega, setEntrega] = useState('');
  const [facturacion, setFacturacion] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});

  const generateHexId = () => {
    return Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
  };

  // Validaciones en tiempo real
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateCuit = (cuit) => {
    return cuit.length >= 10 && cuit.length <= 11 && /^\d+$/.test(cuit);
  };

  const validatePhone = (phone) => {
    return phone.length >= 8;
  };

  const handleFieldChange = (field, value, validator) => {
    // Actualizar el valor
    switch(field) {
      case 'usuarios': setUsiariosl(value); break;
      case 'cuit': setCuit(value); break;
      case 'razonsocial': setRazonSocial(value); break;
      case 'nombre': setNombre(value); break;
      case 'apellido': setApellido(value); break;
      case 'telefono': setTelefono(value); break;
      case 'observacion': setObservacion(value); break;
      case 'fantasia': setFantasia(value); break;
      case 'provincia': setProvincia(value); break;
      case 'redes': setRedes(value); break;
      case 'entrega': setEntrega(value); break;
      case 'facturacion': setFacturacion(value); break;
    }

    // Marcar como tocado
    setTouched(prev => ({ ...prev, [field]: true }));

    // Validar si hay un validador específico
    if (validator && touched[field]) {
      const isValid = validator(value);
      setErrors(prev => ({ 
        ...prev, 
        [field]: !isValid 
      }));
    }
  };

  const handleRegistro = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const trimmedEmail = usuarios.trim();
  
    const q = query(collection(db, 'mayoristaar'), where('usuarios', '==', usuarios));
    const querySnapshot = await getDocs(q);
  
    if (!querySnapshot.empty) {
      Swal.fire({
        icon: 'error',
        title: 'Email ya registrado',
        text: 'El correo electrónico ya está registrado. Intenta con otro email.',
        confirmButtonColor: 'var(--primary-color)'
      });
      setIsSubmitting(false);
      return;
    }
  
    const uniqueId = Date.now() + Math.floor(Math.random() * 100);
    const idClienteHex = generateHexId();
  
    try {
      const docRef = await addDoc(collection(db, 'mayoristaar'), {
        usuarios,
        cuit,
        razonsocial,
        nombre,
        apellido,
        provincia,
        fantasia,
        redes,
        entrega,
        facturacion,
        telefono,
        observacion,
        tipo: 1,
        estado: 0,
        cargado: 0,
        idcliente: idClienteHex,
      });
  
      console.log("Document written with ID: ", docRef.id);
  
      Swal.fire({
        icon: 'success',
        title: '¡Solicitud enviada!',
        text: 'Tu solicitud ha sido enviada con éxito. Nos pondremos en contacto contigo pronto.',
        confirmButtonColor: 'var(--primary-color)'
      });
       
      navigate('/');
    } catch (error) {
      console.error("Error adding document: ", error);
      if (error.code === 'resource-exhausted') {
        Swal.fire({
          icon: 'error',
          title: 'Error de Cuota',
          text: 'Hemos excedido nuestras cuotas de Firebase, por favor intenta más tarde.',
          confirmButtonColor: 'var(--primary-color)'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Ocurrió un error al procesar tu solicitud. Intenta nuevamente.',
          confirmButtonColor: 'var(--primary-color)'
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  // Validaciones mejoradas para cada paso
  const isStep1Valid = usuarios && validateEmail(usuarios) && 
                      cuit && validateCuit(cuit) && 
                      razonsocial.trim() && 
                      fantasia.trim();
  
  const isStep2Valid = nombre.trim() && 
                      apellido.trim() && 
                      telefono && validatePhone(telefono);
  
  const isStep3Valid = observacion.trim().length >= 20;

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="registro-page">
      <div className="registro-background">
        <div className="background-overlay"></div>
      </div>
      
      <motion.div 
        className="registro-container"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="registro-header" variants={itemVariants}>
          <Link to="/" className="back-button">
            <FaArrowLeft />
            <span>volver</span>
          </Link>
          <div className="logo-container">
            <img src={logo} alt="alto.mayorista" className="logo" />
          </div>
        </motion.div>

        <div className="registro-layout">
          {/* Left Column - Info */}
          <motion.div className="left-column" variants={itemVariants}>
            <h2 className="form-title">crear usuario</h2>
            
            <div className="info-section">
              <h3>Únicamente venta mayorista</h3>
              <p>
                Si buscas nuestros productos con un fin comercial, por favor completa el siguiente formulario.
              </p>
              <div className="info-note">
                <strong>Nota:</strong> Nos tomamos tiempo para validar los datos. Si el CUIT no es del rubro afín 
                y no podemos verificar el fin comercial de tu negocio, no podremos autorizar tu registro.
              </div>
            </div>
          </motion.div>

          {/* Right Column - Form */}
          <motion.div className="right-column" variants={itemVariants}>
            {/* Progress Steps */}
            <div className="progress-steps">
              <div className={`step ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>
                <div className="step-number">1</div>
                <span>empresa</span>
              </div>
              <div className={`step ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>
                <div className="step-number">2</div>
                <span>personal</span>
              </div>
              <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
                <div className="step-number">3</div>
                <span>detalles</span>
              </div>
            </div>

            {/* Form */}
            <div className="form-card">
              <form onSubmit={handleRegistro} className="registro-form">
                {/* Step 1: Empresa */}
                {currentStep === 1 && (
                  <motion.div 
                    className="form-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h3>Información de la empresa</h3>
                <div className="form-group">
                  <label>
                    <FaEnvelope />
                    Email corporativo *
                  </label>
                  <input 
                    type="email" 
                    value={usuarios} 
                    onChange={(e) => handleFieldChange('usuarios', e.target.value, validateEmail)}
                    onBlur={() => setTouched(prev => ({ ...prev, usuarios: true }))}
                    required 
                    placeholder="empresa@ejemplo.com"
                    className={touched.usuarios ? (validateEmail(usuarios) ? 'valid' : 'invalid') : ''}
                  />
                  {touched.usuarios && !validateEmail(usuarios) && (
                    <span className="error-message">Ingresa un email válido</span>
                  )}
                </div>
                <div className="form-group">
                  <label>
                    <FaBuilding />
                    CUIT *
                  </label>
                  <input 
                    type="text" 
                    value={cuit} 
                    onChange={(e) => handleFieldChange('cuit', e.target.value.replace(/\D/g, ''), validateCuit)}
                    onBlur={() => setTouched(prev => ({ ...prev, cuit: true }))}
                    required 
                    placeholder="20-12345678-9"
                    maxLength="11"
                    className={touched.cuit ? (validateCuit(cuit) ? 'valid' : 'invalid') : ''}
                  />
                  {touched.cuit && !validateCuit(cuit) && (
                    <span className="error-message">CUIT debe tener 10-11 dígitos</span>
                  )}
                </div>
                <div className="form-group">
                  <label>
                    <FaBuilding />
                    Razón Social *
                  </label>
                  <input 
                    type="text" 
                    value={razonsocial} 
                    onChange={(e) => handleFieldChange('razonsocial', e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, razonsocial: true }))}
                    required 
                    placeholder="Razón social completa según AFIP"
                    className={touched.razonsocial ? (razonsocial.trim() ? 'valid' : 'invalid') : ''}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <FaStore />
                    Nombre Fantasía *
                  </label>
                  <input 
                    type="text" 
                    value={fantasia} 
                    onChange={(e) => handleFieldChange('fantasia', e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, fantasia: true }))}
                    required 
                    placeholder="Nombre comercial o de fantasía"
                    className={touched.fantasia ? (fantasia.trim() ? 'valid' : 'invalid') : ''}
                  />
                </div>
                <div className="form-actions">
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={nextStep}
                    disabled={!isStep1Valid}
                  >
                    Siguiente
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Personal */}
            {currentStep === 2 && (
              <motion.div 
                className="form-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h3>Información personal</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <FaUser />
                      Nombre *
                    </label>
                    <input 
                      type="text" 
                      value={nombre} 
                      onChange={(e) => handleFieldChange('nombre', e.target.value)}
                      onBlur={() => setTouched(prev => ({ ...prev, nombre: true }))}
                      required 
                      placeholder="Tu nombre"
                      className={touched.nombre ? (nombre.trim() ? 'valid' : 'invalid') : ''}
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <FaUser />
                      Apellido *
                    </label>
                    <input 
                      type="text" 
                      value={apellido} 
                      onChange={(e) => handleFieldChange('apellido', e.target.value)}
                      onBlur={() => setTouched(prev => ({ ...prev, apellido: true }))}
                      required 
                      placeholder="Tu apellido"
                      className={touched.apellido ? (apellido.trim() ? 'valid' : 'invalid') : ''}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>
                    <FaPhone />
                    Teléfono *
                  </label>
                  <input 
                    type="tel" 
                    value={telefono} 
                    onChange={(e) => handleFieldChange('telefono', e.target.value, validatePhone)}
                    onBlur={() => setTouched(prev => ({ ...prev, telefono: true }))}
                    required 
                    placeholder="+54 11 1234-5678"
                    className={touched.telefono ? (validatePhone(telefono) ? 'valid' : 'invalid') : ''}
                  />
                  {touched.telefono && !validatePhone(telefono) && (
                    <span className="error-message">Teléfono debe tener al menos 8 caracteres</span>
                  )}
                </div>
                <div className="form-group">
                  <label>
                    <FaMapMarkerAlt />
                    Provincia
                  </label>
                  <input 
                    type="text" 
                    value={provincia} 
                    onChange={(e) => handleFieldChange('provincia', e.target.value)}
                    placeholder="Provincia donde se encuentra tu negocio"
                  />
                </div>
                <div className="form-actions">
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={prevStep}
                  >
                    Anterior
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={nextStep}
                    disabled={!isStep2Valid}
                  >
                    Siguiente
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Detalles */}
            {currentStep === 3 && (
              <motion.div 
                className="form-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h3>Detalles adicionales</h3>
                <div className="form-group">
                  <label>
                    <FaInstagram />
                    Redes / Instagram
                  </label>
                  <input 
                    type="text" 
                    value={redes} 
                    onChange={(e) => handleFieldChange('redes', e.target.value)}
                    placeholder="@tu_instagram o link de redes sociales"
                  />
                </div>
                <div className="form-group">
                  <label>
                    <FaMapMarkerAlt />
                    Dirección de entrega
                  </label>
                  <input 
                    type="text" 
                    value={entrega} 
                    onChange={(e) => handleFieldChange('entrega', e.target.value)}
                    placeholder="Calle, número, ciudad, código postal"
                  />
                </div>
                <div className="form-group">
                  <label>
                    <FaMapMarkerAlt />
                    Dirección de facturación
                  </label>
                  <input 
                    type="text" 
                    value={facturacion} 
                    onChange={(e) => handleFieldChange('facturacion', e.target.value)}
                    placeholder="Si es diferente a la de entrega"
                  />
                </div>
                <div className="form-group">
                  <label>
                    <FaEdit />
                    Descripción del negocio *
                  </label>
                  <textarea
                    value={observacion}
                    onChange={(e) => handleFieldChange('observacion', e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, observacion: true }))}
                    placeholder="Describí tu negocio: qué vendes, tu experiencia, cantidad de empleados, etc. (mínimo 20 caracteres)"
                    required
                    rows={4}
                    className={touched.observacion ? (isStep3Valid ? 'valid' : 'invalid') : ''}
                  />
                  <div className="character-count">
                    <span className={observacion.length >= 20 ? 'valid' : 'invalid'}>
                      {observacion.length}/20 caracteres mínimos
                    </span>
                  </div>
                  {touched.observacion && !isStep3Valid && (
                    <span className="error-message">Descripción muy corta. Contanos más sobre tu negocio.</span>
                  )}
                </div>
                <div className="form-actions">
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={prevStep}
                  >
                    Anterior
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary btn-submit"
                    disabled={isSubmitting || !isStep3Valid}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="loading-spinner"></div>
                        Enviando solicitud...
                      </>
                    ) : (
                      'Enviar solicitud de registro'
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </form>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Registro;
import React from 'react';
import './Home.css';
import logo from '../../assets/logo1.png';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  };

  const buttonVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    },
    hover: {
      y: -3,
      transition: {
        duration: 0.2,
        ease: "easeInOut"
      }
    }
  };

  return (
    <motion.div 
      className="home-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className='content-wrapper' variants={itemVariants}>
        <motion.div className="logo-wrapper" variants={itemVariants}>
          <img src={logo} alt="alto.mayorista" className="home-logo" />
        </motion.div>
        <motion.h2 className="brand-subtitle" variants={itemVariants}>
          business to business
        </motion.h2>
        
        <motion.div className="buttons-container" variants={itemVariants}>
          <motion.div variants={buttonVariants} whileHover="hover">
            <a 
              href="https://altomayorista.com/account/login/"
              className='btn-ingresar'
              target="_blank"
              rel="noopener noreferrer"
            >
              ingresar
            </a>
          </motion.div>
          <motion.div variants={buttonVariants} whileHover="hover">
            <a
              href="https://altomayorista.com/"
              className="btn-productos"
              target="_blank"
              rel="noopener noreferrer"
            >
              ver productos
            </a>
          </motion.div>
          <motion.div variants={buttonVariants} whileHover="hover">
            <Link to="/registro" className='btn-crear-cuenta'>
              crear cuenta
            </Link>
          </motion.div>
        </motion.div>

        <motion.p className="info-text" variants={itemVariants}>
          Para ver nuestros productos con precio es necesario crear una cuenta.
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

export default Home;
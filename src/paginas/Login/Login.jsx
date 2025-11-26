import React, { useState } from 'react';
import { logo } from '../../hooks/useCarrito';
import { useAuth } from '../../hooks/useAuth';
import './Login.css';

const Login = ({ onBack, onLoginSuccess, onNavigate }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const [registerData, setRegisterData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    email: '',
    telefono: '',
    direccion: '',
    run: '',
    dv: '0'
  });

  const handleRegisterChange = (field, value) => {
    setRegisterData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    if (isRegister) {
      try {
        const confirmPassword = document.getElementById('confirm-password').value;

        if (password !== confirmPassword) {
          setErrorMessage('Las contraseñas no coinciden');
          setIsLoading(false);
          return;
        }

        if (!registerData.nombre || !registerData.apellidoPaterno || !registerData.apellidoMaterno || !registerData.email) {
          setErrorMessage('Por favor completa todos los campos obligatorios');
          setIsLoading(false);
          return;
        }

        const finalRegisterData = {
          nombre: registerData.nombre,
          apellidoPaterno: registerData.apellidoPaterno,
          apellidoMaterno: registerData.apellidoMaterno,
          run: registerData.run ? parseInt(registerData.run) : 25000000,
          dv: registerData.dv || "0",
          email: registerData.email,
          telefono: registerData.telefono || "",
          direccion: registerData.direccion || "",
          username: username,
          password: password
        };

        const response = await fetch('http://localhost:8080/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(finalRegisterData),
        });

        const data = await response.json();

        if (data.success) {
          setErrorMessage('✅ Cuenta creada exitosamente - Ya puedes iniciar sesión');
          setTimeout(() => {
            setIsRegister(false);
            setErrorMessage('');
            setRegisterData({
              nombre: '',
              apellidoPaterno: '',
              apellidoMaterno: '',
              email: '',
              telefono: '',
              direccion: '',
              run: '',
              dv: '0'
            });
          }, 3000);
        } else {
          setErrorMessage(data.message || 'Error en el registro');
        }
      } catch (error) {
        console.error('Error en registro:', error);
        setErrorMessage('Error de conexión con el servidor');
      }
    } else {
      try {
        const response = await fetch('http://localhost:8080/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: username,
            password: password
          }),
        });

        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          const userType = data.userType;
          const isAdminUser = data.isAdmin || userType === 1;
          
          const userData = {
            username: data.username,
            nombre: data.nombre || data.username,
            email: data.email,
            userId: data.userId,
            userType: userType
          };

          login(userData, isAdminUser);
          
          setErrorMessage(`¡Bienvenido ${data.username}!`);
          
          setTimeout(() => {
            onLoginSuccess();
            if (userType === 1) {
              onNavigate('admin-dashboard');
            } else if (userType === 2) {
              onNavigate('sales-dashboard');
            } else {
              onNavigate('inicio');
            }
          }, 1000);
        } else {
          setErrorMessage(data.message || 'Usuario o contraseña incorrectos');
        }
      } catch (error) {
        console.error('Error en login:', error);
        setErrorMessage('Error de conexión con el servidor');
      }
    }
    
    setIsLoading(false);
    setUsername('');
    setPassword('');
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <img src={logo} alt="Logo Tienda Mascotas" className="login-logo" />
          <h2>{isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'}</h2>
          <p style={{color: '#666', fontSize: '0.9rem', textAlign: 'center', marginTop: '0.5rem'}}>
            {!isRegister && (
              <>
                <strong>Usuarios de prueba:</strong><br/>
                Admin: VIOYARZUNS / ADMIN321123<br/>
                Cliente: SAPEREZ / CLIENT321123<br/>
                Vendedor: TOLOPEZ / SALES321123
              </>
            )}
          </p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Usuario:</label>
          <input 
            type="text" 
            id="username" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Ej: VIOYARZUNS" 
            required 
            disabled={isLoading}
          />
          
          <label htmlFor="password">Contraseña:</label>
          <input 
            type="password" 
            id="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ej: ADMIN321123" 
            required 
            disabled={isLoading}
          />

          {isRegister && (
            <>
              <label htmlFor="nombre">Nombre:</label>
              <input 
                type="text" 
                id="nombre" 
                value={registerData.nombre}
                onChange={(e) => handleRegisterChange('nombre', e.target.value)}
                placeholder="Ingresa tu nombre" 
                required 
                disabled={isLoading}
              />
              
              <label htmlFor="apellidoPaterno">Apellido Paterno:</label>
              <input 
                type="text" 
                id="apellidoPaterno" 
                value={registerData.apellidoPaterno}
                onChange={(e) => handleRegisterChange('apellidoPaterno', e.target.value)}
                placeholder="Ingresa tu apellido paterno" 
                required 
                disabled={isLoading}
              />
              
              <label htmlFor="apellidoMaterno">Apellido Materno:</label>
              <input 
                type="text" 
                id="apellidoMaterno" 
                value={registerData.apellidoMaterno}
                onChange={(e) => handleRegisterChange('apellidoMaterno', e.target.value)}
                placeholder="Ingresa tu apellido materno" 
                required 
                disabled={isLoading}
              />
              
              <label htmlFor="email">Email:</label>
              <input 
                type="email" 
                id="email" 
                value={registerData.email}
                onChange={(e) => handleRegisterChange('email', e.target.value)}
                placeholder="Ingresa tu email" 
                required 
                disabled={isLoading}
              />
              
              <label htmlFor="run">RUN (Opcional):</label>
              <input 
                type="number" 
                id="run" 
                value={registerData.run}
                onChange={(e) => handleRegisterChange('run', e.target.value)}
                placeholder="Ej: 12345678" 
                disabled={isLoading}
              />
              
              <label htmlFor="dv">DV (Opcional):</label>
              <input 
                type="text" 
                id="dv" 
                value={registerData.dv}
                onChange={(e) => handleRegisterChange('dv', e.target.value)}
                placeholder="Ej: 9" 
                maxLength="1"
                disabled={isLoading}
              />
              
              <label htmlFor="telefono">Teléfono (Opcional):</label>
              <input 
                type="tel" 
                id="telefono" 
                value={registerData.telefono}
                onChange={(e) => handleRegisterChange('telefono', e.target.value)}
                placeholder="Ingresa tu teléfono" 
                disabled={isLoading}
              />
              
              <label htmlFor="direccion">Dirección (Opcional):</label>
              <input 
                type="text" 
                id="direccion" 
                value={registerData.direccion}
                onChange={(e) => handleRegisterChange('direccion', e.target.value)}
                placeholder="Ingresa tu dirección" 
                disabled={isLoading}
              />
              
              <label htmlFor="confirm-password">Confirmar Contraseña:</label>
              <input 
                type="password" 
                id="confirm-password" 
                placeholder="Confirma tu contraseña" 
                required 
                disabled={isLoading}
              />
            </>
          )}

          <button 
            type="submit" 
            className="submit-btn"
            disabled={isLoading}
          >
            {isLoading ? '🔐 Conectando...' : (isRegister ? 'Registrarse' : 'Iniciar Sesión')}
          </button>
        </form>

        <div className="login-options">
          <button 
            type="button"
            className="switch-mode-btn"
            onClick={() => setIsRegister(!isRegister)}
            disabled={isLoading}
          >
            {isRegister ? '¿Ya tienes cuenta? Inicia Sesión' : '¿No tienes cuenta? Regístrate'}
          </button>
        </div>

        {errorMessage && (
          <p id="error-message" style={{ 
            color: errorMessage.includes('✅') || errorMessage.includes('Bienvenido') ? 'green' : 'red',
            fontSize: '0.9rem',
            textAlign: 'center'
          }}>
            {errorMessage}
          </p>
        )}

        <button 
          className="back-home" 
          onClick={onBack}
          disabled={isLoading}
        >
          ← Volver al inicio
        </button>

        <div style={{marginTop: '1rem', fontSize: '0.8rem', color: '#999', textAlign: 'center'}}>
          &copy; 2025 Tienda de Mascotas. Todos los derechos reservados.
        </div>
      </div>
    </div>
  );
};

export default Login;
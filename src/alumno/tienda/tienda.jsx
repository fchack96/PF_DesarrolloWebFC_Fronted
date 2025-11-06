import { useState } from "react";
import "./tienda.css"; 

// imágenes
import Eli from "./avatars/Eli.jpeg";
import Mercader from "./avatars/Mercader.jpeg";
import Carpa from "./avatars/carpa.jpg";
import Fuego from "./avatars/fuego.jpeg";
import Titi from "./avatars/titiritero.jpeg";
import Peon from "./avatars/peon.jpeg";
import Aire from "./avatars/aire.jpeg";
import Tierra from "./avatars/Tierra.jpeg";
import Imam from "./avatars/imam.jpeg";
import Elec from "./avatars/electrico.jpeg"
// datos estáticos
const avatares = [
  { id: 1, nombre: "Eli", precio: 100, imagen: Eli, historia: "El abismo puede que sea profundo, pero la luz del conocimiento lo es todo" },
  { id: 2, nombre: "El mercader", precio: 10, imagen: Mercader, historia: "¡Estoy aburrido! Estoy en el desierto y no he vendido nada. El tonto de Pedro me debe dinero... oh espera, ¿veo una bufanda roja a lo lejos?" },
  { id: 3, nombre: "Imam Misterioso", precio: 200, imagen: Imam, historia: "¿?" },
  { id: 4, nombre: "Titiritero Demoniaco", precio: 200, imagen: Titi, historia: "Una sombra que mueve los hilos del destino." },
  { id: 5, nombre: "Peón", precio: 200, imagen: Peon, historia: "Un simple soldado, pero con un corazón leal." },
];

const elementales = [
  { id: 6, nombre: "Imam de Tierra", precio: 200, imagen: Tierra, historia: "Nota de pedro, El bardo: Si te encuentras con estos pequeños no dudes que te ayudaran los Simam....son especiales" },
  { id: 7, nombre: "Imam de fuego", precio: 200, imagen: Fuego, historia: "Nota del mercader: No los molestes, casi me queman la cola" },
  { id: 8, nombre: "Imam de Aire", precio: 200, imagen: Aire, historia: "Nota del mercader: si por accidente sueltas aire y desaparecen esos pequeños. Tranquilo ellos vuelven a su forma" },
  { id: 9, nombre: "Imam Electrico", precio: 200, imagen: Elec, historia: "Nota del mercader: si por accidente sueltas aire y desaparecen esos pequeños. Tranquilo ellos vuelven a su forma" },
  
];

// componente reutilizable para una card
function AvatarCard({ avatar, onComprar }) {
  return (
    <div className="tienda-card">
      <img src={avatar.imagen} alt={avatar.nombre} className="tienda-avatar" />
      <h3>{avatar.nombre}</h3>
      <p>{avatar.precio} monedas</p>
      <button onClick={() => onComprar(avatar)}>Comprar</button>
    </div>
  );
}

export default function Tienda() {
  const [avatarSeleccionado, setAvatarSeleccionado] = useState(null);

  const comprarAvatar = (avatar) => {
    setAvatarSeleccionado(avatar);
    alert(`Has comprado: ${avatar.nombre} por ${avatar.precio} monedas`);
  };

  const cerrarModal = () => {
    setAvatarSeleccionado(null);
  };

  return (
    <div className="tienda-container">
      {/* imagen decorativa */}
      <img src={Carpa} className="carpa" alt="Carpa" />

      {/* primera sección */}
      <div className="tienda-grid">
        {avatares.map((avatar) => (
          <AvatarCard key={avatar.id} avatar={avatar} onComprar={comprarAvatar} />
        ))}
      </div>

      {/* segunda sección */}
      <h3 className="elemt">¡Compra todos los Simam Elementales!</h3>
      <div className="tienda-grid">
        {elementales.map((avatar) => (
          <AvatarCard key={avatar.id} avatar={avatar} onComprar={comprarAvatar} />
        ))}
      </div>

      {/* Modal */}
      {avatarSeleccionado && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="cerrar-btn" onClick={cerrarModal}>✖</button>
            <img
              src={avatarSeleccionado.imagen}
              alt={avatarSeleccionado.nombre}
              className="modal-avatar"
            />
            <h2>{avatarSeleccionado.nombre}</h2>
            <p className="historia">{avatarSeleccionado.historia}</p>
          </div>
        </div>
      )}
    </div>
  );
}

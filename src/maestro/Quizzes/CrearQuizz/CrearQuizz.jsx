import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { crearQuiz } from "../../../services/quizzesService";
import { listarMaterias } from "../../../services/materiaService";
import { getMaestroByUsuarioId, getMaestroById } from "../../../services/maestroService";
import { getCurrentUser } from "../../../services/authService";
import { v4 as uuidv4 } from "uuid";
import "./CrearQuizz.css";

const CrearQuizz = () => {
  const navigate = useNavigate();
  const [selectedMateria, setSelectedMateria] = useState("");
  const [selectedGrado, setSelectedGrado] = useState("");
  const [materias, setMaterias] = useState([]);
  const [grados, setGrados] = useState([]);
  const [maestroGrados, setMaestroGrados] = useState([]);
  const [preguntas, setPreguntas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    nombre: "",
    dificultad: "basico",
    tiempoLimite: 0,
  });

  const preguntasContainerRef = useRef(null);
  const respuestaContainerRef = useRef(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const usuario = getCurrentUser();
        if (!usuario?._id) {
          toast.error("No se encontró información del usuario");
          return;
        }

        const maestroBasico = await getMaestroByUsuarioId(usuario._id);
        if (!maestroBasico?._id) {
          toast.error("No se encontró información del maestro");
          return;
        }

        const maestroCompleto = await getMaestroById(maestroBasico._id);

        if (maestroCompleto?.grado_materias) {
          const gradosProcesados = maestroCompleto.grado_materias.map((grado) => ({
            gradoId: grado.id_grado._id,
            nombre: grado.id_grado.nombre || "Sin nombre",
            estado: grado.grado_completo ? "Activo" : "Inactivo",
            gradoCompleto: grado.grado_completo,
            materias: grado.id_materia.map((materia) => ({
              nombre: materia.nombre,
              _id: materia._id,
            })),
          }));

          setMaestroGrados(gradosProcesados);
          setGrados(gradosProcesados);

          if (gradosProcesados.length > 0) {
            setSelectedGrado(gradosProcesados[0].gradoId);
          }
        }

        const materiasData = await listarMaterias();
        setMaterias(materiasData);
      } catch (error) {
        console.error("Error al cargar datos del maestro o las materias:", error);
        toast.error("Error al cargar la información del maestro o las materias");
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  const handleMateriaChange = (e) => setSelectedMateria(e.target.value);

  const handleGradoChange = (e) => {
    setSelectedGrado(e.target.value);
    setSelectedMateria("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const materiasFilteredByGrado = useMemo(() => {
    if (!selectedGrado) return [];
    const gradoSeleccionado = maestroGrados.find((g) => g.gradoId === selectedGrado);
    if (!gradoSeleccionado) return [];
    return gradoSeleccionado.materias || [];
  }, [selectedGrado, maestroGrados]);

  // Verificar si una respuesta ya existe
  const respuestaExisteEnPregunta = (pregIndex, textoRespuesta, excluirIndex = -1) => {
    const pregunta = preguntas[pregIndex];
    if (!pregunta) return false;
    return pregunta.respuestas.some(
      (resp, index) =>
        index !== excluirIndex &&
        resp.text.trim().toLowerCase() === textoRespuesta.trim().toLowerCase()
    );
  };

  const handleCrearPregunta = () => {
    const newPregunta = {
      id: uuidv4(),
      pregunta: "",
      respuestas: [{ id: uuidv4(), text: "", isCorrect: true }],
    };

    const preguntaExistente = preguntas.some(
      (preg) => preg.pregunta.trim().toLowerCase() === newPregunta.pregunta.trim().toLowerCase()
    );

    if (preguntaExistente) {
      toast.error("No puedes ingresar la misma pregunta.");
      return;
    }

    setPreguntas((prev) => [...prev, newPregunta]);

    setTimeout(() => {
      preguntasContainerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }, 100);
  };

  const addRespuesta = (pregIndex) => {
    if (preguntas[pregIndex]?.respuestas.length >= 6) {
      toast.error("Máximo 6 respuestas por pregunta");
      return;
    }

    const newRespuesta = { id: uuidv4(), text: "", isCorrect: false };
    const newPreguntas = [...preguntas];
    newPreguntas[pregIndex].respuestas.push(newRespuesta);
    setPreguntas(newPreguntas);
  };

  // 🔹 Nuevo: eliminar respuesta
  const eliminarRespuesta = (pregIndex, respIndex) => {
    const newPreguntas = [...preguntas];
    newPreguntas[pregIndex].respuestas.splice(respIndex, 1);
    setPreguntas(newPreguntas);
  };

  const handleRespuestaChange = (pregIndex, respIndex, field, value) => {
    if (field === "text") {
      const textoNormalizado = value.trim().toLowerCase();
      if (respuestaExisteEnPregunta(pregIndex, textoNormalizado, respIndex)) {
        toast.error("No puedes tener respuestas duplicadas en la misma pregunta");
        return;
      }
    }

    const newPreguntas = [...preguntas];
    newPreguntas[pregIndex].respuestas[respIndex][field] = value;

    if (field === "isCorrect" && value) {
      newPreguntas[pregIndex].respuestas.forEach((r, i) => {
        if (i !== respIndex) r.isCorrect = false;
      });
    }

    setPreguntas(newPreguntas);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedMateria || !selectedGrado || preguntas.length === 0 || !formData.nombre) {
      toast.error("Por favor completa todos los campos.");
      return;
    }

    const tieneRespuestasDuplicadas = preguntas.some((pregunta) => {
      const textosRespuestas = pregunta.respuestas
        .map((resp) => resp.text.trim().toLowerCase())
        .filter((text) => text !== "");
      const textosUnicos = new Set(textosRespuestas);
      return textosRespuestas.length !== textosUnicos.size;
    });

    if (tieneRespuestasDuplicadas) {
      toast.error("Hay preguntas con respuestas duplicadas. Por favor corrige antes de enviar.");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const idMaestro = user?._id || user?.id;

    if (!idMaestro) {
      toast.error("No se encontró el ID del maestro. Por favor inicie sesión nuevamente.");
      return;
    }

    const invalid = preguntas.some((p) => !p.respuestas.some((r) => r.isCorrect));
    if (invalid) {
      toast.error("Cada pregunta debe tener al menos una respuesta correcta.");
      return;
    }

    const preguntasSinTexto = preguntas.filter((p) => !p.pregunta.trim());
    if (preguntasSinTexto.length > 0) {
      toast.error("Todas las preguntas deben tener texto.");
      return;
    }

    const respuestasSinTexto = preguntas.some((p) => p.respuestas.some((r) => !r.text.trim()));
    if (respuestasSinTexto) {
      toast.error("Todas las respuestas deben tener texto.");
      return;
    }

    // (No se toca la lógica del modo avanzado ni tiempo límite)

    const preguntasFormateadas = preguntas.map((preg) => {
      const respuestaCorrecta = preg.respuestas.find((r) => r.isCorrect);
      return {
        pregunta: preg.pregunta,
        respuestas: preg.respuestas.map((r) => r.text),
        respuesta_correcta: respuestaCorrecta ? respuestaCorrecta.text : "",
        experiencia_otorgada: 10,
      };
    });

    const quizData = {
      nombre: formData.nombre,
      id_materia: selectedMateria,
      preguntas: preguntasFormateadas,
      modo: formData.dificultad,
      activo: true,
      id_grado: selectedGrado,
      id_maestro: idMaestro,
      estado: "disponible",
      ...(formData.dificultad === "avanzado" && {
        tiempo_limite: parseInt(formData.tiempoLimite),
      }),
    };

    try {
      setIsLoading(true);
      await crearQuiz(quizData);
      toast.success("Quiz creado con éxito");
      navigate("/maestro/quiz/misquiz");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || error.message || "Error al crear el quiz";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const eliminarPregunta = (pregIndex) => {
    const newPreguntas = preguntas.filter((_, index) => index !== pregIndex);
    setPreguntas(newPreguntas);
  };

  if (isLoading && materias.length === 0) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="crear-quiz-container">
      <h1 className="quiz-title">Generador de Quiz</h1>

      <form onSubmit={handleSubmit} className="quiz-form">
        <div className="form-section">
          <h2 className="section-title">Información del Quiz</h2>

          <div className="form-group">
            <label>Nombre del Quiz:</label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              placeholder="Ej: Quiz de Matemáticas - Suma y Resta"
              className="form-input"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Grado:</label>
              <select
                name="grado"
                value={selectedGrado}
                onChange={handleGradoChange}
                className="form-select"
                required
              >
                <option value="">Seleccione un grado</option>
                {maestroGrados.map((grado) => (
                  <option key={grado.gradoId} value={grado.gradoId}>
                    {grado.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Materia:</label>
              <select
                name="materia"
                value={selectedMateria}
                onChange={handleMateriaChange}
                className="form-select"
                required
                disabled={!selectedGrado}
              >
                <option value="">
                  {!selectedGrado
                    ? "Primero seleccione un grado"
                    : materiasFilteredByGrado.length === 0
                    ? "No hay materias para este grado"
                    : "Seleccione una materia"}
                </option>
                {materiasFilteredByGrado.map((materia) => (
                  <option key={materia._id} value={materia._id}>
                    {materia.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Dificultad:</label>
              <select
                name="dificultad"
                value={formData.dificultad}
                onChange={handleInputChange}
                className="form-select"
              >
                <option value="basico">Básico</option>
                <option value="avanzado">Avanzado</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title">Agregar Preguntas</h2>

          <div className="preguntas-lista" ref={preguntasContainerRef}>
            {preguntas.map((preg, pregIndex) => (
              <div key={preg.id} className="pregunta-card">
                <div className="pregunta-header">
                  <span className="pregunta-numero">Pregunta {pregIndex + 1}</span>
                  <button
                    type="button"
                    onClick={() => eliminarPregunta(pregIndex)}
                    className="btn-eliminar"
                  >
                    Eliminar
                  </button>
                </div>

                <div className="form-group">
                  <label>Pregunta:</label>
                  <input
                    type="text"
                    value={preg.pregunta}
                    onChange={(e) => {
                      const newPreguntas = [...preguntas];
                      newPreguntas[pregIndex].pregunta = e.target.value;
                      setPreguntas(newPreguntas);
                    }}
                    className="form-input"
                    placeholder="Escribe la pregunta..."
                    required
                  />
                </div>

                <div className="opciones-grid">
                  {preg.respuestas.map((resp, respIndex) => (
                    <div key={resp.id} className="opcion-item" ref={respuestaContainerRef}>
                      <input
                        type="text"
                        value={resp.text}
                        onChange={(e) =>
                          handleRespuestaChange(pregIndex, respIndex, "text", e.target.value)
                        }
                        placeholder={`Respuesta ${respIndex + 1}`}
                        className="form-input"
                        required
                      />
                      <input
                        type="radio"
                        name={`correcta-${pregIndex}`}
                        checked={resp.isCorrect}
                        onChange={(e) =>
                          handleRespuestaChange(pregIndex, respIndex, "isCorrect", e.target.checked)
                        }
                        className="radio-input"
                      />
                      <label>Correcta</label>

                      {/* 🔹 Botón para eliminar respuesta */}
                      <button
                        type="button"
                        className="btn-eliminar-respuesta"
                        onClick={() => eliminarRespuesta(pregIndex, respIndex)}
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addRespuesta(pregIndex)}
                  className="btn-agregar-respuesta"
                >
                  + Agregar Respuesta
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCrearPregunta}
            className="btn-agregar-pregunta"
          >
            + Agregar Pregunta
          </button>
        </div>

        <button type="submit" className="btn-crear-quiz" disabled={isLoading}>
          {isLoading ? "Creando Quiz..." : "Crear Quiz"}
        </button>
      </form>
    </div>
  );
};

export default CrearQuizz;

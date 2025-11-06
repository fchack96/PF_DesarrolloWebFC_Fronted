import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getQuizzById, actualizarQuiz } from "../../services/quizzesService";
import { listarMaterias } from "../../services/materiaService";
import { listarGrados } from "../../services/gradoService";
import { v4 as uuidv4 } from "uuid";
import "../Quizzes/CrearQuizz/CrearQuizz.css";

const EditarQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedMateria, setSelectedMateria] = useState("");
  const [selectedGrado, setSelectedGrado] = useState("");
  const [monedas, setMonedas] = useState(0);
  const [materias, setMaterias] = useState([]);
  const [grados, setGrados] = useState([]);
  const [preguntas, setPreguntas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    nombre: "",
    dificultad: "basico",
    tiempoLimite: 0,
  });

  const preguntasContainerRef = useRef(null); // Referencia al contenedor de preguntas
  const respuestaContainerRef = useRef(null); // Referencia a la última respuesta agregada

  // Cargar los datos del quiz y las opciones
  useEffect(() => {
    cargarDatos();
  }, [id]);

  const cargarDatos = async () => {
    try {
      setIsLoading(true);
      const [quizData, materiasData, gradosData] = await Promise.all([
        getQuizzById(id),
        listarMaterias(),
        listarGrados(),
      ]);

      if (!quizData) {
        toast.error("Quiz no encontrado");
        navigate("/maestro/quiz/misquiz");
        return;
      }

      setMaterias(materiasData);
      setGrados(gradosData);

      setFormData({
        nombre: quizData.nombre || "",
        dificultad: quizData.modo === "individual" ? "basico" : "avanzado",
        tiempoLimite: quizData.tiempo_limite || 0,
      });

      setSelectedMateria(quizData.id_materia?._id || quizData.id_materia || "");
      setSelectedGrado(quizData.id_grado?._id || quizData.id_grado || "");

      const totalExperiencia = quizData.preguntas?.reduce((sum, p) => sum + (p.experiencia_otorgada || 0), 0) || 0;
      setMonedas(totalExperiencia);

      const preguntasFormateadas = quizData.preguntas?.map((preg, index) => ({
        id: uuidv4(),
        pregunta: preg.pregunta || "",
        respuestas: preg.respuestas?.map((resp) => ({
          id: uuidv4(),
          text: resp,
          isCorrect: resp === preg.respuesta_correcta,
        })) || [],
        custom: false,
        valorCustom: preg.experiencia_otorgada || 0,
      })) || [];

      setPreguntas(preguntasFormateadas);
    } catch (error) {
      console.error("Error al cargar datos:", error);
      toast.error("Error al cargar el quiz");
      navigate("/maestro/quiz/misquiz");
    } finally {
      setIsLoading(false);
    }
  };

  // Cambios en los campos del formulario
  const handleMateriaChange = (e) => setSelectedMateria(e.target.value);
  const handleGradoChange = (e) => setSelectedGrado(e.target.value);
  const handleMonedasChange = (e) => setMonedas(parseFloat(e.target.value) || 0);
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Verificar si existe una respuesta duplicada dentro de la misma pregunta
  const checkDuplicateAnswer = (pregIndex, answerText) => {
    const respuestasExistentes = preguntas[pregIndex]?.respuestas.map((r) => r.text);
    return respuestasExistentes?.includes(answerText);
  };

  // Crear nueva pregunta
  const handleCrearPregunta = () => {
    const newPregunta = {
      id: uuidv4(),
      pregunta: "",
      respuestas: [{ id: uuidv4(), text: "", isCorrect: true }],
      custom: false,
      valorCustom: 0,
    };
    setPreguntas((prev) => [...prev, newPregunta]);

    // Desplazamos hacia la última pregunta agregada
    setTimeout(() => {
      preguntasContainerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
        inline: "start",
      });
    }, 100);
  };

  // Agregar una respuesta
  const addRespuesta = (pregIndex) => {
    const newRespuesta = { id: uuidv4(), text: "", isCorrect: false };

    // Validar si la respuesta ya existe
    if (checkDuplicateAnswer(pregIndex, newRespuesta.text)) {
      toast.error("Esta respuesta ya existe. Por favor, elige otra.");
      return;
    }

    const newPreguntas = [...preguntas];
    newPreguntas[pregIndex].respuestas.push(newRespuesta);
    setPreguntas(newPreguntas);

    // Desplazar hacia la última respuesta agregada
    setTimeout(() => {
      respuestaContainerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 100);
  };

  // Cambiar una respuesta
  const handleRespuestaChange = (pregIndex, respIndex, field, value) => {
    const newPreguntas = [...preguntas];
    newPreguntas[pregIndex].respuestas[respIndex][field] = value;

    // Verificar si la respuesta duplicada existe al editar
    if (field === "text" && checkDuplicateAnswer(pregIndex, value)) {
      toast.error("Esta respuesta ya existe. Por favor, elige otra.");
      return;
    }

    if (field === "isCorrect" && value) {
      newPreguntas[pregIndex].respuestas.forEach((r, i) => {
        if (i !== respIndex) r.isCorrect = false;
      });
    }

    setPreguntas(newPreguntas);
  };

  // Eliminar pregunta
  const eliminarPregunta = (pregIndex) => {
    const newPreguntas = preguntas.filter((_, index) => index !== pregIndex);
    setPreguntas(newPreguntas);
  };

  // Calcular los valores de monedas
  const calculateValores = () => {
    let sumCustoms = 0;
    let numCustoms = 0;
    preguntas.forEach((preg) => {
      if (preg.custom) {
        sumCustoms += parseFloat(preg.valorCustom) || 0;
        numCustoms++;
      }
    });
    const remaining = monedas - sumCustoms;
    const numNonCustom = preguntas.length - numCustoms;
    const valorNonCustom = numNonCustom > 0 ? remaining / numNonCustom : 0;
    return preguntas.map((preg) =>
      preg.custom ? parseFloat(preg.valorCustom) || 0 : valorNonCustom
    );
  };

  const valores = useMemo(() => calculateValores(), [preguntas, monedas]);

  // Manejar la sumisión del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedMateria || !selectedGrado || preguntas.length === 0 || !formData.nombre) {
      toast.error("Por favor completa todos los campos.");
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

    const respuestasSinTexto = preguntas.some((p) =>
      p.respuestas.some((r) => !r.text.trim())
    );
    if (respuestasSinTexto) {
      toast.error("Todas las respuestas deben tener texto.");
      return;
    }

    if (valores.some((v) => v < 0)) {
      toast.error("La suma de los valores personalizados excede el total de monedas.");
      return;
    }

    const preguntasFormateadas = preguntas.map((preg, index) => {
      const respuestaCorrecta = preg.respuestas.find(r => r.isCorrect);
      
      return {
        pregunta: preg.pregunta,
        respuestas: preg.respuestas.map(r => r.text),
        respuesta_correcta: respuestaCorrecta ? respuestaCorrecta.text : "",
        experiencia_otorgada: Math.round(valores[index]),
      };
    });

    const quizData = {
      nombre: formData.nombre,
      id_materia: selectedMateria,
      preguntas: preguntasFormateadas,
      modo: "individual",
      id_grado: selectedGrado,
    };

    try {
      setIsLoading(true);
      await actualizarQuiz(id, quizData);
      toast.success("Quiz actualizado con éxito");
      navigate("/maestro/quiz/misquiz");
    } catch (error) {
      console.error("Error al actualizar quiz:", error);
      const errorMessage = error.response?.data?.message || error.message || "Error al actualizar el quiz";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && preguntas.length === 0) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Cargando quiz...</p>
      </div>
    );
  }

  return (
    <div className="crear-quiz-container">
      <h1 className="quiz-title">Editar Quiz</h1>

      <form onSubmit={handleSubmit} className="quiz-form">
        {/* Información del Quiz */}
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
              <label>Materia:</label>
              <select
                name="materia"
                value={selectedMateria}
                onChange={handleMateriaChange}
                className="form-select"
                required
              >
                <option value="">Seleccione una materia</option>
                {materias.map((materia) => (
                  <option key={materia._id} value={materia._id}>
                    {materia.nombre}
                  </option>
                ))}
              </select>
            </div>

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
                {grados.map((grado) => (
                  <option key={grado._id} value={grado._id}>
                    {grado.nombre}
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

            {formData.dificultad === "avanzado" && (
              <div className="form-group">
                <label>Tiempo Límite (minutos):</label>
                <input
                  type="number"
                  name="tiempoLimite"
                  value={formData.tiempoLimite}
                  onChange={handleInputChange}
                  min="1"
                  className="form-input"
                  placeholder="Ej: 30"
                  required
                />
              </div>
            )}
          </div>
        </div>

        {/* Preguntas */}
        <div className="form-section">
          <h2 className="section-title">Preguntas</h2>

          <button
            type="button"
            onClick={handleCrearPregunta}
            className="btn-agregar-pregunta"
          >
            + Agregar Pregunta
          </button>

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
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            type="button"
            onClick={() => navigate("/maestro/quiz/misquiz")}
            className="btn-crear-quiz"
            style={{ background: "#6b7280" }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn-crear-quiz"
            disabled={isLoading}
          >
            {isLoading ? "Actualizando..." : "Guardar Cambios"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditarQuiz;

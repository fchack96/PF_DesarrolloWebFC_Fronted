// src/pages/maestro/CrearQuizz.jsx
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { crearQuiz } from "../../../services/quizzesService";
import { listarMaterias } from "../../../services/materiaService";
import { listarGrados } from "../../../services/gradoService";
import { v4 as uuidv4 } from "uuid";
import "./CrearQuizz.css";

const CrearQuizz = () => {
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
    valorPregunta: 5,
    tiempoLimite: 0,
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const materiasData = await listarMaterias();
        const gradosData = await listarGrados();
        setMaterias(materiasData);
        setGrados(gradosData);
      } catch (error) {
        console.error("Error al obtener datos de materias o grados:", error);
        toast.error("Error al cargar las materias y grados");
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleMateriaChange = (e) => setSelectedMateria(e.target.value);
  const handleGradoChange = (e) => setSelectedGrado(e.target.value);
  const handleMonedasChange = (e) => setMonedas(parseFloat(e.target.value) || 0);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCrearPregunta = () => {
    const newPregunta = {
      id: uuidv4(),
      pregunta: "",
      respuestas: [{ id: uuidv4(), text: "", isCorrect: true }],
      custom: false,
      valorCustom: 0,
    };
    setPreguntas((prev) => [...prev, newPregunta]);
  };

  const addRespuesta = (pregIndex) => {
    const newRespuesta = { id: uuidv4(), text: "", isCorrect: false };
    const newPreguntas = [...preguntas];
    newPreguntas[pregIndex].respuestas.push(newRespuesta);
    setPreguntas(newPreguntas);
  };

  const handleRespuestaChange = (pregIndex, respIndex, field, value) => {
    const newPreguntas = [...preguntas];
    newPreguntas[pregIndex].respuestas[respIndex][field] = value;

    if (field === "isCorrect" && value) {
      newPreguntas[pregIndex].respuestas.forEach((r, i) => {
        if (i !== respIndex) r.isCorrect = false;
      });
    }

    setPreguntas(newPreguntas);
  };

  const handleCustomValueChange = (pregIndex, value) => {
    const newPreguntas = [...preguntas];
    newPreguntas[pregIndex].valorCustom = parseFloat(value) || 0;
    setPreguntas(newPreguntas);
  };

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

    if (valores.some((v) => v < 0)) {
      toast.error("La suma de los valores personalizados excede el total de monedas.");
      return;
    }

    const preguntasConValor = preguntas.map((preg, index) => ({
      ...preg,
      valor: valores[index],
    }));

    const quizData = {
      nombre: formData.nombre,
      preguntas: preguntasConValor,
      id_materia: selectedMateria,
      id_grado: selectedGrado,
      dificultad: formData.dificultad,
      monedas,
      valorPregunta: formData.valorPregunta,
      tiempoLimite: formData.dificultad === "avanzado" ? formData.tiempoLimite : 0,
      id_maestro: localStorage.getItem("maestroId"), 
    };

    try {
      setIsLoading(true);
      await crearQuiz(quizData);  
      toast.success("Quiz creado con éxito");
      navigate("/maestro/quiz/misquiz");
    } catch (error) {
      console.error("Error al crear el quiz:", error);
      toast.error(error.message || "Error al crear el quiz");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="crear-quiz-container">
      <h1 className="quiz-title">Generador de Quiz</h1>

      <form onSubmit={handleSubmit} className="quiz-form">
        {/* Formulario de creación de quiz */}
      </form>
    </div>
  );
};

export default CrearQuizz;

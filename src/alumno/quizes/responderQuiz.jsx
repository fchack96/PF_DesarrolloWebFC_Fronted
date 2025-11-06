import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuizzById, calcularQuiz } from "../../services/quizzesService";
import { getEstudianteByUsuarioId } from "../../services/estudianteService";
import { DndContext, useDraggable, useDroppable } from "@dnd-kit/core";

export default function ResponderQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [respuestas, setRespuestas] = useState({});
  const [resultado, setResultado] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [totalTime, setTotalTime] = useState(0); // 🔹 total de segundos
  const timerRef = useRef(null);
  const autoSubmitRef = useRef(false);

  // 🔹 Cargar el quiz
  useEffect(() => {
    async function fetchQuiz() {
      try {
        if (!quizId) return;
        const data = await getQuizzById(quizId);
        setQuiz(data);

        // Si el quiz es modo avanzado, inicializamos el temporizador aca se cambia el tiempo
        if (data?.modo === "avanzado") {
          setTimeLeft(300); // 5 minuto
          setTotalTime(300);
        }
      } catch (err) {
        console.error("Error cargando el quiz:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchQuiz();
  }, [quizId]);

  // ⏱ Control del temporizador
  useEffect(() => {
    if (timeLeft === null || resultado) return;
    if (timeLeft <= 0 && !autoSubmitRef.current) {
      autoSubmitRef.current = true;
      handleSubmitAuto();
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [timeLeft, resultado]);

  if (loading)
    return (
      <p className="text-center text-lg font-semibold text-black">
        Cargando quiz...
      </p>
    );
  if (!quiz)
    return (
      <p className="text-center text-red-500 font-semibold">
        No se encontró el quiz.
      </p>
    );

  // 🔹 Guardar respuesta seleccionada
  const handleSelect = (preguntaId, respuesta) => {
    setRespuestas((prev) => ({ ...prev, [preguntaId]: respuesta }));
  };

  // 🔹 Enviar quiz manual
  const handleSubmit = async (e) => {
    e.preventDefault();
    enviarRespuestas();
  };

  // 🔹 Envío automático
  const handleSubmitAuto = async () => {
    enviarRespuestas(true);
  };

  // 🔹 Lógica común para enviar respuestas
  const enviarRespuestas = async (auto = false) => {
    try {
      const usuarioStr = localStorage.getItem("user");
      if (!usuarioStr) throw new Error("Usuario no encontrado");
      const usuario = JSON.parse(usuarioStr);

      const estudiante = await getEstudianteByUsuarioId(usuario._id);
      if (!estudiante || !estudiante._id)
        throw new Error("No se encontró el estudiante asociado");

      const respuestasArray = quiz.preguntas.map((p) => respuestas[p._id] || "");

      if (!auto && respuestasArray.includes("")) {
        alert("Por favor, responde todas las preguntas antes de enviar.");
        return;
      }

      const result = await calcularQuiz({
        idEstudiante: estudiante._id,
        idQuiz: quiz._id,
        respuestasEstudiante: respuestasArray,
      });

      clearInterval(timerRef.current);
      setResultado(result);
    } catch (err) {
      console.error("Error calculando quiz:", err);
      alert("Ocurrió un error al calcular el quiz: " + err.message);
    }
  };

  // 🔹 Elemento arrastrable
  const DraggableRespuesta = ({ id, label }) => {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
      id,
    });
    const style = {
      transform: transform
        ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
        : undefined,
    };
    return (
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        style={style}
        className="p-3 bg-gradient-to-r from-indigo-500 to-blue-500 text-white font-semibold rounded-lg cursor-pointer hover:from-indigo-600 hover:to-blue-600 transition-all duration-300 shadow-md hover:shadow-lg select-none z-10"
      >
        {label}
      </div>
    );
  };

  // 🔹 Zona de destino
  const DropZone = ({ preguntaId, respuestaSeleccionada }) => {
    const { setNodeRef, isOver } = useDroppable({ id: preguntaId });
    return (
      <div
        ref={setNodeRef}
        className={`border-4 border-dashed rounded-xl p-6 text-center min-h-[70px] transition-all duration-300 ${
          isOver
            ? "bg-green-200 border-green-600 scale-105"
            : respuestaSeleccionada
            ? "bg-green-100 border-green-500 shadow-md animate-pulse-smooth"
            : "bg-purple-50 border-purple-300 hover:border-purple-500 hover:bg-purple-100"
        }`}
      >
        {respuestaSeleccionada ? (
          <span className="font-bold text-black text-lg">
            ✅ {respuestaSeleccionada}
          </span>
        ) : (
          <span className="text-gray-400 italic text-sm">
            Arrastra la respuesta aquí
          </span>
        )}
      </div>
    );
  };

  // 🔹 Formato del tiempo (mm:ss)
  const formatTime = (t) => {
    const m = Math.floor(t / 60)
      .toString()
      .padStart(2, "0");
    const s = (t % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // 🔹 Calcular ancho de la barra
  const progressPercent =
    totalTime > 0 ? Math.max((timeLeft / totalTime) * 100, 0) : 0;

  return (
    <div className="relative">
      {/* Contenido principal */}
      <div
        className={`max-w-3xl mx-auto mt-10 p-8 bg-white rounded-2xl shadow-2xl border border-gray-100 transition-all duration-300 quiz-contenedor !text-black ${
          resultado ? "blur-sm scale-[0.98]" : ""
        }`}
      >
        <h2 className="text-3xl font-extrabold text-center text-indigo-700 mb-6 drop-shadow">
          {quiz.nombre}
        </h2>

        {/* ⏱ Mostrar contador y barra de progreso */}
        {quiz.modo === "avanzado" && timeLeft !== null && (
          <div className="text-center mb-6">
            <p className="text-xl font-bold text-red-600 mb-2">
              Tiempo restante: {formatTime(timeLeft)}
            </p>

            {/* 🔹 Barra de progreso visual */}
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="h-4 bg-gradient-to-r from-green-500 via-yellow-400 to-red-500 transition-all duration-1000 ease-linear"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <DndContext
            onDragEnd={({ active, over }) => {
              if (over) {
                const respuestaTexto = active.id.split("-").slice(1).join("-");
                handleSelect(over.id, respuestaTexto);
              }
            }}
          >
            {quiz.preguntas.map((p, idx) => (
              <div
                key={p._id}
                className="mb-10 p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl shadow-inner border border-indigo-100"
              >
                <p className="font-bold mb-4 text-lg !text-black">
                  {idx + 1}. {p.pregunta}
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                  {p.respuestas.map((r, i) => (
                    <DraggableRespuesta
                      key={`${p._id}-${i}`}
                      id={`${p._id}-${r}`}
                      label={r}
                    />
                  ))}
                </div>

                <DropZone
                  preguntaId={p._id}
                  respuestaSeleccionada={respuestas[p._id]}
                />
              </div>
            ))}
          </DndContext>

          <button
            type="submit"
            className="w-full mt-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-md hover:shadow-xl"
          >
            Enviar respuestas ✉️
          </button>
        </form>
      </div>

      {/* 🔹 Modal de resultados */}
      {resultado && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-gray-300 text-center max-w-md w-full animate-slide-up resultado-modal !text-black">
            <h3 className="text-3xl font-extrabold !text-black mb-4">
              🎉 ¡Resultados del Quiz!
            </h3>
            <div className="text-lg mb-6 space-y-2">
              <p className="!text-black">
                ✅ Total respuestas: {resultado.totalRespuestas}
              </p>
              <p className="!text-black">
                🎯 Correctas: {resultado.respuestasCorrectas}
              </p>
              <p className="!text-black">
                ⭐ Experiencia ganada: +{resultado.experienciaGanada}
              </p>
              <p className="!text-black">
                💰 Monedas ganadas: +{resultado.monedasGanadas}
              </p>
              <p className="!text-black">
                🆙 Nivel subido:{" "}
                <span className="font-bold !text-black">
                  {resultado.nivelSubido ? "Sí" : "No aún"}
                </span>
              </p>
            </div>
            <div className="flex justify-center">
              <button
                onClick={() =>
                  navigate(`/alumno/materias/${quiz.id_materia}/quizes`)
                }
                className="px-5 py-2 rounded-lg bg-green-600 hover:bg-green-700 font-semibold text-white transition-all"
              >
                ← Volver
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 🔹 Animaciones */
const styles = `
@keyframes pulse-smooth {
  0%, 100% { background-color: #dcfce7; }
  50% { background-color: #bbf7d0; }
}
.animate-pulse-smooth { animation: pulse-smooth 2s infinite; }
@keyframes slide-up {
  from { transform: translateY(40px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.animate-slide-up { animation: slide-up 0.4s ease-out; }
.resultado-modal, .resultado-modal *, .quiz-contenedor, .quiz-contenedor * {
  color: black !important;
}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${styles}</style>`);

import { memo } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { v4 as uuidv4 } from "uuid"; // Asegúrate de instalar uuid: npm install uuid

const PreguntaItem = memo(({ pregunta, index, movePregunta, id }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: "PREGUNTA",
    item: { id, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const [, drop] = useDrop(() => ({
    accept: "PREGUNTA",
    hover: (item) => {
      if (item.index !== index) {
        movePregunta(item.index, index);
        item.index = index;
      }
    },
  }));

  return (
    <div
      ref={(node) => drag(drop(node))}
      className={`p-2 border border-gray-300 rounded-md mb-2 ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      {pregunta.pregunta || `Pregunta ${index + 1}`}
    </div>
  );
});

const DragAndDrop = ({ preguntas, setPreguntas }) => {
  const movePregunta = (fromIndex, toIndex) => {
    const updatedPreguntas = [...preguntas];
    const [moved] = updatedPreguntas.splice(fromIndex, 1);
    updatedPreguntas.splice(toIndex, 0, moved);
    setPreguntas(updatedPreguntas);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="p-4 border-2 border-dashed border-gray-400 rounded-lg min-h-[200px]">
        {preguntas.map((pregunta, index) => (
          <PreguntaItem
            key={pregunta.id || index} // Usa id si existe, sino index
            id={pregunta.id || index}
            index={index}
            pregunta={pregunta}
            movePregunta={movePregunta}
          />
        ))}
      </div>
    </DndProvider>
  );
};

export default DragAndDrop;
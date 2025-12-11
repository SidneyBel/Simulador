echo "🤖 Inicializando Ollama para Business Simulator..."

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar si Ollama está corriendo
echo "📡 Verificando conexión con Ollama..."
sleep 5  # Esperar a que Ollama inicie

if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo -e "${RED} No se pudo conectar con Ollama${NC}"
    echo "Asegúrate de que Ollama esté corriendo con: docker-compose up ollama"
    exit 1
fi

echo -e "${GREEN} Conexión con Ollama establecida${NC}"

# Listar modelos instalados
echo ""
echo "Modelos instalados actualmente:"
curl -s http://localhost:11434/api/tags | grep -o '"name":"[^"]*"' | sed 's/"name":"//;s/"//' | while read model; do
    echo "  - $model"
done

# Verificar si llama3.2 está instalado
if curl -s http://localhost:11434/api/tags | grep -q "llama3.2"; then
    echo -e "${GREEN}Modelo llama3.2 ya está instalado${NC}"
else
    echo -e "${YELLOW}Modelo llama3.2 no encontrado${NC}"
    echo "📥 Descargando modelo llama3.2 (esto puede tardar varios minutos)..."
    
    # Pull del modelo
    curl -X POST http://localhost:11434/api/pull -d '{
      "name": "llama3.2"
    }' &
    
    PULL_PID=$!
    
    # Mostrar progreso
    while kill -0 $PULL_PID 2>/dev/null; do
        echo -n "."
        sleep 2
    done
    
    echo ""
    echo -e "${GREEN}Modelo llama3.2 descargado exitosamente${NC}"
fi

# Verificar instalación final
echo ""
echo "🔍 Verificación final..."
if curl -s http://localhost:11434/api/tags | grep -q "llama3.2"; then
    echo -e "${GREEN}Ollama está listo para usar con llama3.2${NC}"
    echo ""
    echo "🎉 Configuración completada!"
    echo ""
    echo "Puedes probar Ollama con:"
    echo "  curl http://localhost:11434/api/generate -d '{\"model\":\"llama3.2\",\"prompt\":\"Hello\"}'"
else
    echo -e "${RED}Hubo un problema con la instalación del modelo${NC}"
    exit 1
fi

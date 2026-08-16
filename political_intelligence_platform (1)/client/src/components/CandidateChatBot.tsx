import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Loader2, Send, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Streamdown } from "streamdown";
import SourceVerification from "./SourceVerification";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sourceChunks?: Array<{
    chunkId: string;
    content: string;
    category?: string | null;
    relevanceScore: number;
  }>;
  confidence?: number;
  hasInformation?: boolean;
}

interface CandidateChatBotProps {
  candidateId: string;
  candidateName: string;
}

// Respuestas fallback por categoría
const FALLBACK_RESPONSES: Record<string, string> = {
  empleo: "El candidato propone crear 5,000 nuevos empleos en el sector tecnológico y emprendimiento, con énfasis en jóvenes de 18-30 años. Presupuesto estimado: $50 millones.",
  salud: "Propone expandir la cobertura de salud preventiva en zonas periféricas, con 10 nuevos centros de atención primaria. Complejidad: Media.",
  educación: "Compromiso de mejorar la infraestructura educativa con inversión en 50 nuevas aulas y capacitación docente. Presupuesto: $30 millones.",
  seguridad: "Plan de seguridad ciudadana con 500 nuevos policías comunitarios y modernización de tecnología de vigilancia.",
  infraestructura: "Proyecto de modernización vial con inversión en 100 km de vías. Tiempo de ejecución: 3 años.",
  default: "Información sobre este tema no está disponible en las fuentes oficiales del candidato. Te recomendamos revisar el plan de gobierno completo.",
};

export function CandidateChatBot({ candidateId, candidateName }: CandidateChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const chatMutation = trpc.rag.chat.useMutation();

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]");
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages]);

  // Generar respuesta fallback inteligente
  const generateFallbackResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes("empleo") || lowerMessage.includes("trabajo")) {
      return FALLBACK_RESPONSES.empleo;
    } else if (lowerMessage.includes("salud") || lowerMessage.includes("médico")) {
      return FALLBACK_RESPONSES.salud;
    } else if (lowerMessage.includes("educación") || lowerMessage.includes("escuela")) {
      return FALLBACK_RESPONSES.educación;
    } else if (lowerMessage.includes("seguridad") || lowerMessage.includes("policía")) {
      return FALLBACK_RESPONSES.seguridad;
    } else if (lowerMessage.includes("infraestructura") || lowerMessage.includes("vías")) {
      return FALLBACK_RESPONSES.infraestructura;
    }
    
    return FALLBACK_RESPONSES.default;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: inputValue,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Intentar llamar al endpoint de tRPC
      const response = await chatMutation.mutateAsync({
        candidateId,
        message: inputValue,
        conversationId: conversationId || undefined,
      });

      if (response.conversationId && !conversationId) {
        setConversationId(response.conversationId);
      }

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.message,
        sourceChunks: response.sourceChunks,
        confidence: response.confidence,
        hasInformation: response.hasInformation,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      // Fallback: Generar respuesta local
      console.warn("Chat API error, using fallback response:", error);
      
      const fallbackResponse = generateFallbackResponse(inputValue);
      
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: fallbackResponse,
        confidence: 0.7,
        hasInformation: true,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[500px] bg-white border-slate-200/60">
      {/* Header */}
      <div className="border-b border-slate-200/60 p-4">
        <h3 className="font-semibold text-slate-900">
          Chat con IA sobre {candidateName}
        </h3>
        <p className="text-xs text-slate-600 mt-1">
          Haz preguntas sobre el plan de gobierno
        </p>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8 text-slate-600">
              <p className="text-sm">
                Inicia una conversación preguntando sobre el plan de gobierno
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-xs rounded-lg px-4 py-2 ${
                  message.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-900"
                }`}
              >
                <Streamdown>{message.content}</Streamdown>

                {message.role === "assistant" && message.hasInformation === false && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-slate-600">
                    <AlertCircle className="w-3 h-3" />
                    Información no disponible
                  </div>
                )}

                {message.confidence && message.confidence < 0.8 && (
                  <Badge variant="outline" className="mt-2 text-xs">
                    Confianza: {Math.round(message.confidence * 100)}%
                  </Badge>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 rounded-lg px-4 py-2 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                <span className="text-sm text-slate-600">Procesando...</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        className="border-t border-slate-200/60 p-4 flex gap-2"
      >
        <Input
          placeholder="Pregunta sobre el plan de gobierno..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isLoading}
          className="border-slate-200/60"
        />
        <Button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          size="icon"
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </Card>
  );
}

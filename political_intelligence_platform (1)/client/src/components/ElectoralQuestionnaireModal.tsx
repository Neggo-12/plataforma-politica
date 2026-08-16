import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, ChevronLeft } from "lucide-react";

/**
 * Modal del Cuestionario Electoral
 * Recopila las prioridades del votante para calcular compatibilidad
 */

export interface Question {
  id: string;
  question: string;
  options: Array<{
    value: string;
    label: string;
  }>;
}

interface ElectoralQuestionnaireModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  questions: Question[];
  onSubmit: (answers: Record<string, string>) => Promise<void>;
  isLoading?: boolean;
}

export const ElectoralQuestionnaireModal: React.FC<ElectoralQuestionnaireModalProps> = ({
  open,
  onOpenChange,
  questions,
  onSubmit,
  isLoading = false,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;
  const isAnswered = answers[currentQuestion?.id];
  const isLastQuestion = currentStep === questions.length - 1;

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(answers);
      setCurrentStep(0);
      setAnswers({});
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting questionnaire:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAnswerChange = (value: string) => {
    setAnswers({
      ...answers,
      [currentQuestion.id]: value,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Cuestionario de Compatibilidad Electoral</DialogTitle>
          <DialogDescription>
            Responde 10 preguntas sobre tus prioridades políticas para encontrar
            el candidato más afín a tus valores
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Barra de Progreso */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Pregunta {currentStep + 1} de {questions.length}
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Pregunta Actual */}
          {currentQuestion && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">
                {currentQuestion.question}
              </h3>

              {/* Opciones */}
              <RadioGroup
                value={answers[currentQuestion.id] || ""}
                onValueChange={handleAnswerChange}
              >
                <div className="space-y-3">
                  {currentQuestion.options.map((option) => (
                    <div key={option.value} className="flex items-center space-x-3">
                      <RadioGroupItem
                        value={option.value}
                        id={`option-${option.value}`}
                        disabled={isSubmitting || isLoading}
                      />
                      <Label
                        htmlFor={`option-${option.value}`}
                        className="flex-1 cursor-pointer font-normal"
                      >
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Botones de Navegación */}
          <div className="flex items-center justify-between gap-3 pt-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0 || isSubmitting || isLoading}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Anterior
            </Button>

            {isLastQuestion ? (
              <Button
                onClick={handleSubmit}
                disabled={!isAnswered || isSubmitting || isLoading}
                className="flex-1"
              >
                {isSubmitting ? "Calculando compatibilidad..." : "Ver Resultados"}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={!isAnswered || isSubmitting || isLoading}
                className="flex-1"
              >
                Siguiente
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Indicador de Respuestas */}
          <div className="flex flex-wrap gap-1 pt-2">
            {questions.map((q, index) => (
              <div
                key={q.id}
                className={`h-2 w-2 rounded-full transition-colors ${
                  answers[q.id]
                    ? "bg-blue-600"
                    : index <= currentStep
                      ? "bg-muted"
                      : "bg-muted-foreground/20"
                }`}
                title={`Pregunta ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ElectoralQuestionnaireModal;

import { useState, useEffect } from "react";
import { ArrowLeft, Play, Pause, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";

type Problem = "producer-consumer" | "reader-writer" | "dining-philosophers";

interface Process {
  id: number;
  type: "producer" | "consumer" | "reader" | "writer" | "philosopher";
  state: "waiting" | "executing" | "idle";
}

const SynchronizationLab = () => {
  const [problem, setProblem] = useState<Problem>("producer-consumer");
  const [processes, setProcesses] = useState<Process[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [bufferSize, setBufferSize] = useState([5]);
  const [buffer, setBuffer] = useState<number[]>([]);
  const [semaphoreValue, setSemaphoreValue] = useState(1);

  const initializeProcesses = () => {
    if (problem === "producer-consumer") {
      setProcesses([
        { id: 1, type: "producer", state: "idle" },
        { id: 2, type: "producer", state: "idle" },
        { id: 3, type: "consumer", state: "idle" },
        { id: 4, type: "consumer", state: "idle" },
      ]);
      setBuffer([]);
    } else if (problem === "reader-writer") {
      setProcesses([
        { id: 1, type: "reader", state: "idle" },
        { id: 2, type: "reader", state: "idle" },
        { id: 3, type: "writer", state: "idle" },
        { id: 4, type: "reader", state: "idle" },
      ]);
    } else {
      setProcesses([
        { id: 1, type: "philosopher", state: "idle" },
        { id: 2, type: "philosopher", state: "idle" },
        { id: 3, type: "philosopher", state: "idle" },
        { id: 4, type: "philosopher", state: "idle" },
        { id: 5, type: "philosopher", state: "idle" },
      ]);
    }
  };

  useEffect(() => {
    initializeProcesses();
  }, [problem]);

  useEffect(() => {
    if (!isRunning || processes.length === 0) return;

    const interval = setInterval(() => {
      setProcesses((prev) => {
        const newProcesses = [...prev];
        const randomProcess = newProcesses[Math.floor(Math.random() * newProcesses.length)];

        if (problem === "producer-consumer") {
          if (randomProcess.type === "producer" && buffer.length < bufferSize[0]) {
            randomProcess.state = "executing";
            setBuffer((b) => [...b, Math.floor(Math.random() * 100)]);
            toast.success(`Producer ${randomProcess.id} added item to buffer`);
            setTimeout(() => {
              setProcesses((p) => {
                const updated = [...p];
                const idx = updated.findIndex((pr) => pr.id === randomProcess.id);
                if (idx !== -1) updated[idx].state = "idle";
                return updated;
              });
            }, 1000);
          } else if (randomProcess.type === "consumer" && buffer.length > 0) {
            randomProcess.state = "executing";
            setBuffer((b) => b.slice(1));
            toast.success(`Consumer ${randomProcess.id} consumed item from buffer`);
            setTimeout(() => {
              setProcesses((p) => {
                const updated = [...p];
                const idx = updated.findIndex((pr) => pr.id === randomProcess.id);
                if (idx !== -1) updated[idx].state = "idle";
                return updated;
              });
            }, 1000);
          } else {
            randomProcess.state = "waiting";
          }
        } else {
          randomProcess.state = randomProcess.state === "idle" ? "executing" : "idle";
          if (randomProcess.state === "executing") {
            toast.info(`${randomProcess.type} ${randomProcess.id} is executing`);
          }
        }

        return newProcesses;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isRunning, problem, buffer.length, bufferSize]);

  const getStateColor = (state: string) => {
    switch (state) {
      case "executing":
        return "bg-thread-running";
      case "waiting":
        return "bg-thread-blocked";
      default:
        return "bg-thread-ready";
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-mono p-6">
      <div className="container mx-auto max-w-6xl">
        <Link to="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-primary">Synchronization Lab</h1>
          <p className="text-muted-foreground">
            Explore classic synchronization problems with semaphores and monitors
          </p>
        </div>

        {/* Controls */}
        <Card className="p-6 mb-6 bg-card border-border">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Synchronization Problem</label>
              <Select value={problem} onValueChange={(value) => setProblem(value as Problem)}>
                <SelectTrigger className="bg-secondary">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="producer-consumer">Producer-Consumer</SelectItem>
                  <SelectItem value="reader-writer">Reader-Writer</SelectItem>
                  <SelectItem value="dining-philosophers">Dining Philosophers</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {problem === "producer-consumer" && (
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  Buffer Size: {bufferSize[0]}
                </label>
                <Slider
                  value={bufferSize}
                  onValueChange={setBufferSize}
                  min={1}
                  max={10}
                  step={1}
                  className="w-full"
                />
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={() => setIsRunning(!isRunning)}
                variant={isRunning ? "destructive" : "default"}
              >
                {isRunning ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                {isRunning ? "Pause" : "Start"}
              </Button>
              <Button onClick={initializeProcesses} variant="outline">
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>
          </div>
        </Card>

        {/* Buffer Visualization for Producer-Consumer */}
        {problem === "producer-consumer" && (
          <Card className="p-6 mb-6 bg-card border-border">
            <h3 className="text-lg font-bold mb-4">Shared Buffer</h3>
            <div className="flex gap-2 flex-wrap">
              {Array.from({ length: bufferSize[0] }).map((_, idx) => (
                <div
                  key={idx}
                  className={`w-16 h-16 border-2 rounded-lg flex items-center justify-center font-bold ${
                    buffer[idx] !== undefined
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary border-border"
                  }`}
                >
                  {buffer[idx] !== undefined ? buffer[idx] : "—"}
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Items in buffer: {buffer.length} / {bufferSize[0]}
            </p>
          </Card>
        )}

        {/* Process Visualization */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-bold mb-4">Processes</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {processes.map((process) => (
              <div
                key={process.id}
                className={`${getStateColor(
                  process.state
                )} p-4 rounded-lg text-center font-bold transition-all duration-300`}
              >
                <div className="text-sm capitalize">{process.type}</div>
                <div className="text-2xl">#{process.id}</div>
                <div className="text-xs mt-2 capitalize">{process.state}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SynchronizationLab;

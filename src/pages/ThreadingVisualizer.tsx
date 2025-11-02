import { useState, useEffect } from "react";
import { ArrowLeft, Play, Pause, RotateCcw, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

type ThreadState = "ready" | "running" | "blocked" | "terminated";
type ThreadingModel = "many-to-one" | "one-to-one" | "many-to-many";

interface Thread {
  id: number;
  state: ThreadState;
  userThread: boolean;
}

const ThreadingVisualizer = () => {
  const [model, setModel] = useState<ThreadingModel>("one-to-one");
  const [threads, setThreads] = useState<Thread[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [contextSwitches, setContextSwitches] = useState(0);

  const stateColors = {
    ready: "bg-thread-ready",
    running: "bg-thread-running",
    blocked: "bg-thread-blocked",
    terminated: "bg-thread-terminated",
  };

  const addThread = () => {
    const newThread: Thread = {
      id: threads.length + 1,
      state: "ready",
      userThread: true,
    };
    setThreads([...threads, newThread]);
    toast.success(`Thread ${newThread.id} created`);
  };

  const resetSimulation = () => {
    setThreads([]);
    setContextSwitches(0);
    setIsRunning(false);
    toast.info("Simulation reset");
  };

  useEffect(() => {
    if (!isRunning || threads.length === 0) return;

    const interval = setInterval(() => {
      setThreads((prevThreads) => {
        const newThreads = [...prevThreads];
        const runningIndex = newThreads.findIndex((t) => t.state === "running");

        if (runningIndex !== -1) {
          const randomAction = Math.random();
          if (randomAction < 0.3) {
            newThreads[runningIndex].state = "blocked";
          } else if (randomAction < 0.4) {
            newThreads[runningIndex].state = "terminated";
          } else {
            newThreads[runningIndex].state = "ready";
          }
          setContextSwitches((prev) => prev + 1);
        }

        const readyThreads = newThreads.filter((t) => t.state === "ready");
        if (readyThreads.length > 0) {
          const nextThread = readyThreads[Math.floor(Math.random() * readyThreads.length)];
          const nextIndex = newThreads.findIndex((t) => t.id === nextThread.id);
          if (nextIndex !== -1) {
            newThreads[nextIndex].state = "running";
          }
        }

        const blockedThreads = newThreads.filter((t) => t.state === "blocked");
        if (blockedThreads.length > 0 && Math.random() < 0.3) {
          const unblockThread = blockedThreads[0];
          const unblockIndex = newThreads.findIndex((t) => t.id === unblockThread.id);
          newThreads[unblockIndex].state = "ready";
        }

        return newThreads;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isRunning, threads.length]);

  const modelDescriptions = {
    "many-to-one": "Multiple user threads mapped to a single kernel thread. Blocking operations affect all threads.",
    "one-to-one": "Each user thread mapped to a kernel thread. True concurrency but higher overhead.",
    "many-to-many": "Multiple user threads mapped to multiple kernel threads. Best of both worlds.",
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
          <h1 className="text-4xl font-bold mb-2 text-primary">Threading Model Visualizer</h1>
          <p className="text-muted-foreground">
            Interactive demonstration of multithreading models and thread lifecycle
          </p>
        </div>

        {/* Controls */}
        <Card className="p-6 mb-6 bg-card border-border">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm text-muted-foreground mb-2 block">Threading Model</label>
              <Select value={model} onValueChange={(value) => setModel(value as ThreadingModel)}>
                <SelectTrigger className="bg-secondary">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="many-to-one">Many-to-One</SelectItem>
                  <SelectItem value="one-to-one">One-to-One</SelectItem>
                  <SelectItem value="many-to-many">Many-to-Many</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={addThread} variant="default">
                <Plus className="mr-2 h-4 w-4" />
                Add Thread
              </Button>
              <Button
                onClick={() => setIsRunning(!isRunning)}
                variant={isRunning ? "destructive" : "default"}
              >
                {isRunning ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                {isRunning ? "Pause" : "Start"}
              </Button>
              <Button onClick={resetSimulation} variant="outline">
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-4">{modelDescriptions[model]}</p>
        </Card>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="p-4 bg-card border-border">
            <div className="text-sm text-muted-foreground">Total Threads</div>
            <div className="text-3xl font-bold text-primary">{threads.length}</div>
          </Card>
          <Card className="p-4 bg-card border-border">
            <div className="text-sm text-muted-foreground">Context Switches</div>
            <div className="text-3xl font-bold text-tech-orange">{contextSwitches}</div>
          </Card>
          <Card className="p-4 bg-card border-border">
            <div className="text-sm text-muted-foreground">Running Threads</div>
            <div className="text-3xl font-bold text-thread-running">
              {threads.filter((t) => t.state === "running").length}
            </div>
          </Card>
        </div>

        {/* Thread Visualization */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-bold mb-4">Thread States</h3>
          <div className="space-y-4">
            {["ready", "running", "blocked", "terminated"].map((state) => (
              <div key={state}>
                <div className="text-sm font-semibold mb-2 capitalize text-muted-foreground">
                  {state}
                </div>
                <div className="flex flex-wrap gap-2">
                  {threads
                    .filter((t) => t.state === state)
                    .map((thread) => (
                      <div
                        key={thread.id}
                        className={`${
                          stateColors[state as ThreadState]
                        } px-4 py-2 rounded-lg font-mono text-sm animate-slide-in`}
                      >
                        T{thread.id}
                      </div>
                    ))}
                  {threads.filter((t) => t.state === state).length === 0 && (
                    <div className="text-muted-foreground text-sm italic">No threads in {state} state</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ThreadingVisualizer;

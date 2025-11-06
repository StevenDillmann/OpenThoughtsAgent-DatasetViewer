import { Moon, Sun, Database, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "./ThemeProvider";

export function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <Database className="h-6 w-6" data-testid="icon-logo" />
          <div>
            <h1 className="text-lg font-semibold" data-testid="text-title">
              DC Agent Dataset Viewer
            </h1>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-xs text-muted-foreground" data-testid="text-subtitle">
                ML Foundations & DC Agent Datasets
              </p>
              <div className="flex items-center gap-1.5">
                <a
                  href="https://github.com/mlfoundations"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  data-testid="link-github"
                >
                  GitHub
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="text-xs text-muted-foreground">·</span>
                <a
                  href="https://huggingface.co/mlfoundations-dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  data-testid="link-huggingface-mlfoundations"
                >
                  ML Foundations
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="text-xs text-muted-foreground">·</span>
                <a
                  href="https://huggingface.co/DCAgent"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  data-testid="link-huggingface-dcagent"
                >
                  DC Agent
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          data-testid="button-theme-toggle"
          aria-label="Toggle theme"
        >
          {theme === "light" ? (
            <Moon className="h-5 w-5" />
          ) : (
            <Sun className="h-5 w-5" />
          )}
        </Button>
      </div>
    </header>
  );
}

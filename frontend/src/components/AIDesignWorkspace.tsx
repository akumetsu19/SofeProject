import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ArrowLeft, Sparkles, Wand2 } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface AIDesignWorkspaceProps {
  onBack: () => void;
}

export function AIDesignWorkspace({ onBack }: AIDesignWorkspaceProps) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('realistic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);

  // Mock generated images for demo
  const mockGeneratedImages = [
    'https://images.unsplash.com/photo-1573976530961-b5f6d88bb1c6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xvcmZ1bCUyMGplbGx5ZmlzaCUyMHVuZGVyd2F0ZXJ8ZW58MXx8fHwxNzYwMDA1Mzc4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    
    // Simulate AI generation
    setTimeout(() => {
      setGeneratedImages(mockGeneratedImages);
      setIsGenerating(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button variant="ghost" onClick={onBack} className="mb-6">
            <ArrowLeft className="size-4 mr-2" />
            Back to Home
          </Button>

          <div className="flex items-center gap-3 mb-8">
            <Sparkles className="size-8 text-primary" />
            <h1 className="text-primary">AI Image Generator</h1>
          </div>

          {/* Input Area */}
          <div className="glass-effect rounded-2xl p-8 mb-8 card-elevated">
            <div className="mb-6">
              <Input
                placeholder="An ancient temple overgrown with crystal flowers"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="h-16 px-6 text-lg rounded-xl bg-input-background"
              />
            </div>

            <div className="flex items-center gap-4">
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger className="w-48 h-12 rounded-xl bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realistic">Realistic</SelectItem>
                  <SelectItem value="artistic">Artistic</SelectItem>
                  <SelectItem value="anime">Anime</SelectItem>
                  <SelectItem value="abstract">Abstract</SelectItem>
                  <SelectItem value="vintage">Vintage</SelectItem>
                  <SelectItem value="minimalist">Minimalist</SelectItem>
                </SelectContent>
              </Select>

              <Button 
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="h-12 px-8 rounded-xl gradient-bg-primary text-white hover:opacity-90"
              >
                {isGenerating ? (
                  <>
                    <Wand2 className="size-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="size-5 mr-2" />
                    Generate
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Generated Images Section */}
          {generatedImages.length > 0 && (
            <div>
              <h2 className="mb-6">Generated Images</h2>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {generatedImages.map((image, index) => (
                  <div 
                    key={index}
                    className="glass-effect rounded-2xl overflow-hidden card-elevated cursor-pointer group"
                  >
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <ImageWithFallback
                        src={image}
                        alt={`Generated design ${index + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{style.charAt(0).toUpperCase() + style.slice(1)} Style</span>
                        <Button variant="ghost" size="sm" className="h-8 px-3 text-primary hover:text-primary hover:bg-primary/10">
                          Download
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Canvas Preview for Export */}
              <div className="mt-8 glass-effect rounded-2xl p-6 card-elevated">
                <h3 className="mb-4">Export Options</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-12 rounded-xl">
                    Export for T-Shirt (PNG)
                  </Button>
                  <Button variant="outline" className="h-12 rounded-xl">
                    Export for Sticker (Die-line PNG)
                  </Button>
                  <Button variant="outline" className="h-12 rounded-xl">
                    Export for Sintra Board (PNG)
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Empty State */}
          {generatedImages.length === 0 && !isGenerating && (
            <div className="glass-effect rounded-2xl p-16 text-center card-elevated">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 mb-4">
                <Wand2 className="size-10 text-primary" />
              </div>
              <h3 className="mb-2">Ready to Create</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Enter a prompt above and click Generate to create your custom design with AI
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import {
  Image as ImageIcon,
  Sparkles,
  Download,
  RefreshCw,
  Trash2,
} from "lucide-react";

function ImageStudio() {
  const { darkMode } = useTheme();

  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState(null);
  const [history, setHistory] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateImage = () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);

    // Demo generation
    setTimeout(() => {
      const image = {
        id: Date.now(),
        prompt: prompt.trim(),
        url: `https://picsum.photos/seed/${Date.now()}/900/600`,
      };

      setGeneratedImage(image);
      setHistory((prev) => [image, ...prev]);

      setIsGenerating(false);
    }, 1200);
  };

  const regenerateImage = () => {
    if (!prompt.trim()) return;
    generateImage();
  };

  const deleteHistory = (id) => {
    setHistory((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  const downloadImage = async () => {
    if (!generatedImage) return;

    try {
      const response = await fetch(generatedImage.url);
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "neurodesk-ai-image.jpg";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <div
      className={`min-h-screen p-8 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <ImageIcon size={26} />
          </div>

          <div>
            <h1 className="text-3xl font-bold">
              Image Studio
            </h1>

            <p
              className={`mt-1 ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-500"
              }`}
            >
              Create beautiful images with AI
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Prompt Section */}
        <div
          className={`xl:col-span-1 rounded-2xl border p-6 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >
          <h2 className="text-xl font-semibold mb-5">
            Create Image
          </h2>

          <label
            className={`text-sm ${
              darkMode
                ? "text-slate-400"
                : "text-slate-600"
            }`}
          >
            Describe your image
          </label>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: A futuristic city at night with flying cars..."
            rows={8}
            className={`w-full mt-2 rounded-xl p-4 outline-none resize-none border transition ${
              darkMode
                ? "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500"
                : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500"
            }`}
          />

          <div className="mt-4">
            <p
              className={`text-sm mb-2 ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-600"
              }`}
            >
              Quick Prompts
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                "Futuristic city",
                "Nature landscape",
                "Cyberpunk robot",
                "Space station",
              ].map((item) => (
                <button
                  key={item}
                  onClick={() => setPrompt(item)}
                  className={`px-3 py-2 rounded-lg text-sm transition ${
                    darkMode
                      ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generateImage}
            disabled={isGenerating || !prompt.trim()}
            className="w-full mt-6 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 flex items-center justify-center gap-2 transition"
          >
            {isGenerating ? (
              <>
                <RefreshCw
                  size={19}
                  className="animate-spin"
                />
                Generating...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Generate Image
              </>
            )}
          </button>
        </div>

        {/* Preview */}
        <div
          className={`xl:col-span-2 rounded-2xl border p-6 ${
            darkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-semibold">
              Preview
            </h2>

            {generatedImage && (
              <div className="flex gap-2">
                <button
                  onClick={regenerateImage}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                    darkMode
                      ? "bg-slate-800 hover:bg-slate-700"
                      : "bg-slate-100 hover:bg-slate-200"
                  }`}
                >
                  <RefreshCw size={17} />
                  Regenerate
                </button>

                <button
                  onClick={downloadImage}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg flex items-center gap-2"
                >
                  <Download size={17} />
                  Download
                </button>
              </div>
            )}
          </div>

          {generatedImage ? (
            <div>
              <img
                src={generatedImage.url}
                alt={generatedImage.prompt}
                className="w-full h-[420px] object-cover rounded-2xl"
              />

              <div
                className={`mt-4 p-4 rounded-xl ${
                  darkMode
                    ? "bg-slate-800"
                    : "bg-slate-100"
                }`}
              >
                <p className="text-sm font-medium mb-1">
                  Prompt
                </p>

                <p
                  className={
                    darkMode
                      ? "text-slate-300"
                      : "text-slate-600"
                  }
                >
                  {generatedImage.prompt}
                </p>
              </div>
            </div>
          ) : (
            <div
              className={`h-[480px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center ${
                darkMode
                  ? "border-slate-700 text-slate-500"
                  : "border-slate-300 text-slate-400"
              }`}
            >
              <ImageIcon size={64} />

              <h3 className="text-xl font-semibold mt-5">
                No image generated
              </h3>

              <p className="mt-2 text-sm text-center max-w-md">
                Enter a prompt on the left and click
                Generate Image to create your artwork.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div
        className={`mt-8 rounded-2xl border p-6 ${
          darkMode
            ? "bg-slate-900 border-slate-800"
            : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold">
            Recent Generations
          </h2>

          <span
            className={`text-sm ${
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            {history.length} images
          </span>
        </div>

        {history.length === 0 ? (
          <div
            className={`text-center py-10 ${
              darkMode
                ? "text-slate-500"
                : "text-slate-400"
            }`}
          >
            <ImageIcon
              size={40}
              className="mx-auto mb-3"
            />

            <p>No generated images yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {history.map((image) => (
              <div
                key={image.id}
                className={`rounded-xl overflow-hidden border ${
                  darkMode
                    ? "bg-slate-800 border-slate-700"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <img
                  src={image.url}
                  alt={image.prompt}
                  className="w-full h-40 object-cover"
                />

                <div className="p-3">
                  <p className="text-sm truncate">
                    {image.prompt}
                  </p>

                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => {
                        setGeneratedImage(image);
                        setPrompt(image.prompt);
                      }}
                      className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg py-2 text-sm"
                    >
                      Open
                    </button>

                    <button
                      onClick={() =>
                        deleteHistory(image.id)
                      }
                      className={`p-2 rounded-lg ${
                        darkMode
                          ? "bg-slate-700 hover:bg-red-500/20 text-slate-300 hover:text-red-400"
                          : "bg-slate-200 hover:bg-red-100 text-slate-600 hover:text-red-500"
                      }`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ImageStudio;
import { Download, Film } from "lucide-react";
import React from "react";
import { downloadFile } from "@utils/canvas";

const RightPanel = ({ strips, dark, downloadFile, onViewStrip }) => {
  return (
    <div
      className="w-44 flex-shrink-0 border-l p-3 overflow-y-auto hidden lg:flex flex-col"
      style={{
        borderColor: dark ? "#312e81" : "#fce7f3",
        background: dark ? "#0a0520" : "#fff8fc",
      }}
    >
      <p
        className="text-xs font-bold uppercase tracking-wider mb-3 opacity-60"
        style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
      >
        Strip Terbaru
      </p>

      {strips.slice(0, 10).map((s) => (
        <div
          key={s.id}
          className="mb-2 group relative rounded-xl overflow-hidden shadow cursor-pointer hover:scale-105 transition-all"
          onClick={() => onViewStrip(s)}
        >
          <img src={s.url} alt="strip" className="w-full h-20 object-cover" />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
            <button
              className="p-1.5 rounded-full bg-white shadow"
              onClick={(e) => {
                e.stopPropagation();
                downloadFile(s.url);
              }}
            >
              <Download size={13} color="#ec4899" />
            </button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent px-1.5 py-1">
            <span className="text-white text-xs opacity-80">{s.layout}</span>
          </div>
        </div>
      ))}

      {strips.length === 0 && (
        <div className="text-center opacity-30 mt-10">
          <Film size={28} className="mx-auto mb-2" />
          <p className="text-xs">Strip muncul di sini</p>
        </div>
      )}

      {strips.length > 3 && (
        <p className="text-xs text-center mt-2 opacity-40">
          +{strips.length} total strip
        </p>
      )}
    </div>
  );
};

export default RightPanel;

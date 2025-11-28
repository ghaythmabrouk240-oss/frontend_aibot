// components/test-tailwind.tsx
export default function TestTailwind() {
  return (
    <div className="p-8 space-y-4">
      <div className="p-4 bg-red-500 text-white rounded-lg text-center font-bold">
        🔴 Red Box - Tailwind Test
      </div>
      <div className="p-4 bg-green-500 text-white rounded-lg text-center font-bold">
        🟢 Green Box - Tailwind Test  
      </div>
      <div className="p-4 bg-blue-500 text-white rounded-lg text-center font-bold">
        🔵 Blue Box - Tailwind Test
      </div>
      <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-center font-bold">
        🌈 Gradient Box - Tailwind Test
      </div>
    </div>
  );
}
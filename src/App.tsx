import CompressImage from "./components/CompressImage";
import CompressImageWithWorker from "./components/CompressImageWithWorker";


function App() {
  return (
    <main className="bg-gray-100 min-h-screen grid grid-cols-2 gap-4 px-3 py-4">
      <CompressImage />
      <CompressImageWithWorker />
    </main>
  )
}

export default App;

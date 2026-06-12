import { RiPlantLine } from "react-icons/ri";

const LoadingScreen = () => {
  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-50">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin"></div>
        <RiPlantLine className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-emerald-600" />
      </div>
      <p className="mt-3 text-sm text-gray-500 font-medium">Loading...</p>
    </div>
  );
};

export default LoadingScreen;

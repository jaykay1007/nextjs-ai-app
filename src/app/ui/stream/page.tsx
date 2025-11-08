"use client";
import { useCompletion } from "@ai-sdk/react";
export default function Stream() {
const {
    input,
    handleInputChange,
    completion,
    handleSubmit,
    isLoading,
    error,
    stop,
} = useCompletion({api: "/api/stream"});
    return (
        <div className="flex flex-col gap-4 max-w-lg mx-auto stretch">
            <h1>Stream</h1>
             {isLoading && <p>Loading...</p>}
            {completion && <p className="mb-10 overflow-auto">{completion}</p>}
            {error && <p className="text-red-500">{error.message}</p>}
            <form action="" onSubmit={handleSubmit} className="flex gap-2 fixed bottom-0 w-full max-w-lg mx-auto p-4 bg-white">
                <input
                    placeholder="how can i help you?"
                    className="border border-gray-300 rounded-md px-2 py-1"
                    value={input}
                    onChange={handleInputChange}
                />
                {isLoading&&(
                <button className="bg-red-500 text-amber-50 px-4 rounded hover:bg-red-700 transition-shadow" onClick={stop}>stop</button>
                )}
                <button type="submit" className="bg-blue-500 text-white px-2 py-1 transition-shadow" disabled={isLoading}>Ask</button>
            </form>
           
        </div>
    );
}
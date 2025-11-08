"use client";
import Image from "next/image";
import { useState } from "react";
export default function GenerateImagePage(){
    const [input,setInput] = useState<string>('');
    const [imgSrc,setImgSrc] = useState<string | null>(null);
    const [isLoading,setIsLoading] = useState(false);
    const [error,setError] = useState<string | null>(null);
    const stop = () => {
        setIsLoading(false);
    };
    const handleSubmit = async(e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setImgSrc(null);
        setError(null);
        try {
            const response = await fetch('/api/generate-image', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt: input }),
            });
            const data = await response.json();
            if(!response.ok){
                throw new Error(data.error);
            }
            setImgSrc(`data:image/png;base64,${data}`);
        } catch (error) {
            console.error('Error:', error as string);
            setError(error as string);
        } finally {
            setIsLoading(false);
        }
    };
    return(
        <div className="flex flex-col gap-4 max-w-lg mx-auto stretch">
            <h1>Generate Image</h1>
           <div className=" relative w-full aspect-square mb-20">
            {isLoading? (<div className="w-full h-full animate-pulse bg-gray-400 rounded-2xl"></div>):(imgSrc && <Image src={imgSrc} alt="Generated Image" className="w-full h-auto object-cover rounded-2xl shadow-lg" width={1024} height={1024} />)}
            </div>
            {error && <p className="text-red-500">{error}</p>}
            <form action="" onSubmit={handleSubmit} className="flex gap-2 fixed bottom-0 w-full max-w-lg mx-auto p-4 bg-white">
                <input
                    placeholder="Enter your prompt"
                    className="border border-gray-300 rounded-md px-2 py-1"
                    value={input}
                    onChange={(e)=>setInput(e.target.value)}
                />
                {isLoading&&(
                <button className="bg-red-500 text-amber-50 px-4 rounded hover:bg-red-700 transition-shadow" onClick={stop}>stop</button>
                )}
                <button type="submit" className="bg-blue-500 text-white px-2 py-1 transition-shadow" disabled={isLoading}>Generate</button>
            </form>
           
        </div>
    )
}
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { CiFileOff } from "react-icons/ci";


interface Props {

    onClosed: () => void,
    message: string


}

interface PagoMovil_Types {

  Banco: {
    value: string,
    label: string
  }
  Telefono: string,
  Cedula: string
}

export default function QrModal({ onClosed, message }: Props) {

    const [imagen, setImagen] = useState(() => localStorage.getItem("mi_imagen") || "");

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {

        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === "string") {
                setImagen(reader.result);
                try {
                    localStorage.setItem("mi_imagen", reader.result);
                } catch (error) {
                    console.error("No se pudo guardar en localStorage:", error);
                }
            }
        };
        reader.readAsDataURL(file);





    };



    useEffect(() => {
        const guardada = localStorage.getItem("mi_imagen");
        if (guardada) setImagen(guardada);
    }, []);


    const Datos: PagoMovil_Types = JSON.parse(localStorage.getItem('PagoMovil')!)

    return (


        <div className="h-full w-full flex flex-col items-center justify-center bg-white">
            <div role="status" className="w-dvw sm:w-175 h-200 flex flex-col items-center justify-center z-10">



                <label >
                {imagen ? <img src={imagen} alt="Guardada" className='w-full px-4 rounded-2xl' /> : <CiFileOff size={150} />}

                <input
                    type="file"
                    accept="image/png, image/gif, image/jpeg"
                    className="hidden"
                    onChange={handleFileChange}

                />

                </label>


                { Datos &&   
                
                <div className='flex flex-col items-start justify-center mt-4 font-bold text-xl'>
                 <h1 className='text-black'> Banco: {Datos.Banco.label }  </h1>  
            
                <h1 className='text-black'> Cedula: {Datos.Cedula }  </h1>  
                 <h1 className='text-black'> Telefono: {Datos.Telefono }  </h1>  
                </div>
                
                }


                <h1 className='text-black mt-6 text-5xl font-bold'> {Number(message).toLocaleString("es-VE", {
          style: "currency",
          currency: "VES",
        })
        .replace(/Bs[\s\.]*S/, "Bs")  }</h1>

                <button
                    className='bg-blue-500 w-24 rounded-xl mt-12 mx-auto p-2'
                    onClick={() => onClosed()}

                > Cerrar
                </button>

            </div>
        </div>
    )
}
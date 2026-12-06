
import Image from "next/image";
import { useEffect, useState } from "react";
import { useForm, SubmitHandler, set } from "react-hook-form";
import { RiMoneyDollarBoxFill } from "react-icons/ri";
import Link from "next/link";
import dayjs from "dayjs";
import Switch from "react-switch";
import { RiMoneyEuroBoxFill } from "react-icons/ri";
import { FaRegCopy } from "react-icons/fa";
import weekday from "dayjs/plugin/weekday";
import localizedFormat from "dayjs/plugin/localizedFormat";
import toast, { Toaster } from "react-hot-toast";
import { Api_Bcv } from "@/app/types/api_bcv";
import "dayjs/locale/es";
import LoadingModal from "@/app/components/LoadingModal";
import { IoIosInformationCircle } from "react-icons/io";
import SC_Type_Convertion from "@/app/components/SC_Type_Convertion";
import { useStore } from "@/app/store/useSection";
import Binance from "@/app/components/Binance";
import Error from "@/app/components/Error";
import Navbar from "@/app/components/Navbar";
import { FaWhatsapp } from "react-icons/fa";
import { FaShareAlt } from "react-icons/fa";
import { FaShare } from "react-icons/fa";
import { ImQrcode } from "react-icons/im";
import QrModal from "./qrModal";

dayjs.extend(weekday);
dayjs.extend(localizedFormat);
dayjs.locale("es");

type FormData = {
  cantidad: string;
};

interface PagoMovil_Types {

  Banco: {
    value: string,
    label: string
  }
  Telefono: string,
  Cedula: string
}


export default function Bcv() {

  const store = useStore((store) => store);
  const [dataF, setDataF] = useState<Api_Bcv | null>(null);
  const [Api_Response, setApiResponse] = useState<Number>();
  const [viewQR, setViewQR] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [datosPagomovil, setDatosPagomovil] = useState<PagoMovil_Types | null>(null);
  const [calculo, setCalculo] = useState<number>(0);
  const { register, handleSubmit, watch, setValue } = useForm<FormData>();
  const cantidad_divisas = watch("cantidad");
  const [dia, setDia] = useState<String | null>(null);
  const notify = () => toast("📋​ Copiado ✔️");

  const handleChange = () => {
    store.setToogleDolar();
  };

  useEffect(() => {
    const getData = async () => {
      const response = await fetch("/api/api_bcv");
      const data = await response.json();

      if (data.status === 200) {
        setDataF(data.data);
        setError(false);
        setApiResponse(data.api);
      } else {
        setError(true);
        setDataF(null);
      }
    };

    getData();
  }, []);



  useEffect(() => {

    const Datos: PagoMovil_Types = JSON.parse(localStorage.getItem('PagoMovil')!)

    if (Datos) {

      setDatosPagomovil({
        Banco: {
          value: Datos.Banco.value,
          label: Datos.Banco.label
        },
        Telefono: Datos.Telefono,
        Cedula: Datos.Cedula

      })

    }

  }, [viewQR]);




  useEffect(() => {
    if (dataF) {
      store.setDolar(dataF.current.usd);
      store.setEuro(dataF.current.eur);
    }
  }, [dataF]);

  const onSubmit = handleSubmit(async (data) => {

  });

  useEffect(() => {
    if (dataF) {
      if (Api_Response === 2) {
        setDia(dayjs(dataF.current.date).format("dddd, L"));
      } else {
        setDia(dataF.current.date);
      }

      if (
        cantidad_divisas.length === 0 ||
        cantidad_divisas === "," ||
        cantidad_divisas === "." ||
        !parseFloat(cantidad_divisas.replace(",", "."))
      ) {
        setCalculo(0);
      } else {
        if (store.OptionConvertion === "1") {
          setCalculo(
            Math.round(
              ((parseFloat(cantidad_divisas.replace(",", ".")) *
                Math.round(
                  (store.viewDolar ? dataF?.current.usd : dataF?.current.eur) *
                  100,
                )) /
                100) *
              100,
            ) / 100,
          );
        } else {
          setCalculo(
            parseFloat(cantidad_divisas.replace(",", ".")) /
            (store.viewDolar ? dataF?.current.usd : dataF?.current.eur),
          );
        }
      }
    }
  }, [dataF, cantidad_divisas, store.viewDolar, store.OptionConvertion]);

  useEffect(() => {
    setValue("cantidad", "");
  }, [store.OptionConvertion]);

  useEffect(() => {
    if (cantidad_divisas) {
      if (cantidad_divisas === "," || cantidad_divisas === ".")
        setValue("cantidad", "0.");
      if (cantidad_divisas.length > 1) {
        setValue("cantidad", cantidad_divisas.replace(/([,.])\1+/g, "$1"));
      }
    }
  }, [cantidad_divisas]);

  const Formatear_Moneda = (i: Number): string => {
    return store.OptionConvertion === "1"
      ? i
        .toLocaleString("es-VE", {
          style: "currency",
          currency: "VES",
        })
        .replace(/Bs[\s\.]*S/, "Bs")
      : store.viewDolar
        ? i.toLocaleString("en-US", { style: "currency", currency: "USD" })
        : i.toLocaleString("en-IE", { style: "currency", currency: "EUR" });
  };

  const shareWhatsapp = (monto: string): void => {

    const message = `Fecha: ${new Date().toLocaleDateString('es-VE')}
${cantidad_divisas} ${store.OptionConvertion === '1' ? "$" : " Bs"} ${store.OptionConvertion === '1' ? "x" : "/"} ${store.viewDolar ? dataF?.current.usd.toFixed(2) + " Bs (BCV $)" : dataF?.current.eur.toFixed(2) + " Bs (BCV €)"} 

Total: ${monto}`
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

  }


  const shareWhatsapp_pagoMovil = (monto: number): void => {

    const hoy = new Date();
    const fechaFormateada = hoy.toLocaleDateString('es-VE', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });

    const Datos: PagoMovil_Types = JSON.parse(localStorage.getItem('PagoMovil')!)






    const message =
      `*Pago Móvil*

*Fecha:* ${fechaFormateada}

*Banco:* 
${Datos ? Datos.Banco.label : ""}

*Cédula/RIF:*
${Datos ? Datos.Cedula : ""}

*Teléfono:*
${Datos ? Datos.Telefono : ""}

*Monto exacto Bs:*
${monto.toLocaleString('es-VE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;










    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

  }





  if (!dataF) return <LoadingModal color={"#0b1493"} size={"full"} />;
  if (error) return <Error />;

  if (viewQR) return <QrModal onClosed={() => setViewQR(!viewQR)} message={`${calculo.toFixed(2)}`} />

 // if (viewQR) return <QrModal onClosed={() => setViewQR(!viewQR)} message={`${datosPagomovil?.Banco.value}|${datosPagomovil?.Telefono}|${datosPagomovil?.Cedula}`} />


  //PAGO_MOVIL|0134|04141234567|V12345678|1250.50
  return (

    <div className="flex min-h-screen items-start justify-center bg-linear-to-b from-blue-950 via-blue-900 to-black">



      {dataF && (
        <div className="flex flex-col items-center justify-center w-full">
          <Navbar />

          {/* Logo Principal */}

          <Image
            src="/logobcv.png"
            alt="Picture of the author"
            width={150}
            height={150}
            loading="eager"
            className="mb-4 rounded-2xl w-25 shadow-l h-25"
          />

          {/* Cambio de Componentes BCV  / Binance */}

          {store.Option ? (
            <div className="flex flex-col items-center justify-center w-full mt-4">
              <Switch
                onChange={handleChange}
                checked={store.viewDolar}
                className="react-switch"
                onColor="#1e8420"
                onHandleColor="#084f09"
                offColor="#ffe5b4"
                offHandleColor="#fecd07"
                checkedIcon={
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-start",
                      alignItems: "center",
                      height: "100%",
                      fontSize: 12,
                      color: "white",
                      paddingLeft: 8,
                    }}
                  >
                    USD
                  </div>
                }
                width={70}
                height={35}
                handleDiameter={22}
                uncheckedIcon={
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      height: "100%",
                      fontSize: 12,
                      color: "black",
                      paddingRight: 8,
                    }}
                  >
                    EUR
                  </div>
                }
              />

              <span className="text-white text-2xl mt-4">
                Fecha Actualizacion:
              </span>

              {/*dataF &&  <span className="text-white text-2xl">{dataF.current.date}</span> */}

              <div className="flex flex-wrap items-center justify-center gap-2">
                <IoIosInformationCircle
                  className={
                    Api_Response === 1 ? ` text-green-500` : `text-white`
                  }
                  size={20}
                />
                {dia && <span className="text-white text-2xl">{dia}</span>}
              </div>

              <div className="text-white text-2xl my-6">
                {store.viewDolar ? (
                  <div>
                    {" "}
                    Valor Bcv Dolar:{" "}
                    <span className="font-extrabold text-3xl">
                      {" "}
                      {dataF.current.usd.toFixed(2)} Bs.{" "}
                    </span>{" "}
                  </div>
                ) : (
                  <div>
                    {" "}
                    Valor Bcv Euro:{" "}
                    <span className="font-extrabold text-3xl">
                      {" "}
                      {dataF.current.eur.toFixed(2)} Bs.{" "}
                    </span>{" "}
                  </div>
                )}
              </div>

              <SC_Type_Convertion />

              <form onSubmit={onSubmit}>
                <div className="flex flex-col gap-2 items-center justify- mt-10">
                  <div className="flex flex-wrap items-center justify-center">
                    <input
                      type="text"
                      inputMode="decimal"
                      step="0.01"
                      pattern="[0-9]*"
                      placeholder={
                        store.OptionConvertion === "1"
                          ? "Ingrese Divisa"
                          : "Ingrese Bs."
                      }
                      className="bg-white w-60 font-bold py-2 text-black text-2xl text-center rounded-2xl shadow-2xl"
                      required
                      {...register("cantidad")}
                    />

                    <span>
                      {" "}
                      {store.OptionConvertion === "1" ? (
                        store.viewDolar ? (
                          <RiMoneyDollarBoxFill
                            size={55}
                            className="text-white"

                          />
                        ) : (
                          <RiMoneyEuroBoxFill
                            size={55}
                            className="text-white"

                          />
                        )
                      ) : (
                        <Image
                          src="/bs.png"
                          alt="Picture of the author"
                          width={150}
                          height={150}
                          loading="eager"
                          className=" border-2 border-black ml-1 w-14 h-14 bg-white rounded-full"
                        />
                      )}
                    </span>
                  </div>
                </div>
              </form>

              <div className="bg-gray-300 text-gray-800 py-4 font-bold mt-10 w-80 shadow rounded-2xl text-center text-4xl">
                {Formatear_Moneda(calculo)}
              </div>

              <div className="flex flex-col justify-center items-center mt-4 gap-6">
                <div className="flex flex-wrap items-center justify-center">
                  <FaRegCopy className="text-white" />
                  <button
                    className=" text-white rounded-xl px-2"
                    onClick={() => {
                      navigator.clipboard.writeText(Formatear_Moneda(calculo));
                      notify();
                    }}
                  >
                    Copiar
                  </button>
                </div>
               <div className="flex flex-wrap items-center justify-center gap-2">
               
                <div
                  className="bg-white p-2 flex flex-wrap justify-center items-center gap-2 rounded-xl px-4"
                  onClick={() => shareWhatsapp(Formatear_Moneda(calculo))}>
                  {/*<FaShareAlt />*/}
                  <label className="text-black/90 font-bold"> Enviar... </label>
                  <FaWhatsapp className="text-green-500" size={25} />

                </div>

                   {<div
                  className="bg-white flex flex-wrap justify-center items-center rounded-xl p-2"
                  onClick={() => { setViewQR(true) }}>
                  <label className="text-black/90 font-bold"></label>
                  <ImQrcode className="text-black" size={25} />

                </div> }

                </div>


                <div
                  className="bg-white py-1 flex flex-wrap justify-center items-center gap-2 rounded-xl px-4"
                  onClick={() => shareWhatsapp_pagoMovil(calculo)}>
                  {/*<FaShareAlt />*/}
                  <label className="text-black/90 font-bold"> Pago Movil... </label>
                  <FaWhatsapp className="text-green-500" size={25} />

                </div>

             

              </div>

              <Toaster />

              <p className="text-white my-10">
                <Link href="https://www.bcv.org.ve/">
                  {" "}
                  🌐 Pagina Oficial Bcv{" "}
                </Link>
              </p>
            </div>
          ) : (
            <Binance />
          )}
        </div>
      )}
    </div>




  )


}
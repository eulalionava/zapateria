
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import { getSales } from "@/src/actions";
import { SpinnerLoading } from "@/src/components/SpinnerLoading";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(price);

const ACCESS_CODE = "149319";

type Sale = {
  id: string;
  talla: string;
  porcentajeDescuento: number;
  active: boolean;
  producto: {
    price: number | string;
    priceFabric: number | string;
    images: string[];
  };
};

export default function VentasPage() {
  const router = useRouter();
  const [hasAccess, setHasAccess] = useState(false);
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    const requestAccess = async () => {
      const result = await Swal.fire({
        title: "Acceso a ventas",
        text: "Ingresa el código para consultar todas las ventas.",
        input: "password",
        inputPlaceholder: "Código de acceso",
        inputAttributes: {
          inputMode: "numeric",
          autocomplete: "off",
        },
        confirmButtonText: "Continuar",
        showCancelButton: true,
        cancelButtonText: "Cancelar",
        allowOutsideClick: false,
        allowEscapeKey: false,
        preConfirm: (code) => {
          if (code !== ACCESS_CODE) {
            Swal.showValidationMessage("El código ingresado es incorrecto.");
            return false;
          }

          return true;
        },
      });

      if (result.isConfirmed) {
        setHasAccess(true);
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        router.push("/admin");
      }
    };

    requestAccess();
  }, [router]);

  useEffect(() => {
    if (!hasAccess) return;

    const loadSales = async () => {
      try {
        const response = await getSales();
        setSales(Array.isArray(response) ? (response as Sale[]) : []);
      } catch {
        Swal.fire("Error", "No se pudieron cargar las ventas.", "error");
      }
    };

    loadSales();
  }, [hasAccess]);

  const totalProducts = sales.length;
  const totalProfit = sales.reduce((total, sale) => {
    return total + Number(sale.producto.price) - Number(sale.producto.priceFabric);
  }, 0);

  if (!hasAccess) {
    return <div className="min-h-screen bg-gradient-to-r from-teal-300 to-red-300" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-teal-300 to-red-300 p-6">
      <h1 className="text-3xl font-bold text-white mb-6">
        Ventas
      </h1>

      <div className="grid gap-4">
        {sales.length === 0 ? (
          <div className="bg-white rounded-xl p-6 shadow">
            <SpinnerLoading color="#000000" size={40} />
          </div>
        ) : (
          sales.map((sale) => {
            const priceFabric = Number(sale.producto.priceFabric);
            const price = Number(sale.producto.price);
            const profit = price - priceFabric;

            return (
              <div
                key={sale.id}
                className="flex items-center justify-between bg-white rounded-2xl shadow-md p-5"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-red-100">
                    🛍️
                  </div>

                  <div>
                    <h2 className="text-lg font-bold">
                      producto
                    </h2>

                    <p className="text-gray-500">
                      Talla: {sale.talla}
                    </p>

                    <p className="text-sm">
                      <span className="font-semibold text-[10px] ml-1">
                        {sale.porcentajeDescuento > 0
                          ? `Con descuento ${sale.porcentajeDescuento}%`
                          : ""}
                      </span>
                    </p>

                    <span
                      className={`inline-block mt-2 rounded-full px-3 py-1 text-xs font-semibold ${
                        sale.active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {sale.active ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="grid gap-1 text-right text-sm">
                    <p>
                      <span className="text-gray-500">Precio: </span>
                      <span className="font-semibold">{formatPrice(priceFabric)}</span>
                    </p>
                    <p>
                      <span className="text-gray-500">Venta: </span>
                      <span className="font-semibold">{formatPrice(price)}</span>
                    </p>
                    <p className="font-semibold text-green-700">
                      Ganancia: {formatPrice(profit)}
                    </p>
                  </div>

                  <img src={sale.producto.images[0]} className="w-[100px] h-[100px]" alt=""/>
                </div>
              </div>
            );
          })
        )}
      </div>

      {totalProducts > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl bg-white p-5 shadow-md">
          <p className="text-lg font-bold">Total de productos: {totalProducts}</p>
          <p className="text-lg font-bold text-green-700">
            Ganancia total: {formatPrice(totalProfit)}
          </p>
        </div>
      )}

    </div>
  );
}

'use client'

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

import { ProductItem } from "./productItem";
import { getProducts } from '@/src/actions';
import { GetProduct } from '@/src/interfaces';
import { useProductStore } from '@/src/store';
import { SpinnerLoading } from '@/src/components/SpinnerLoading';




type ProductListProps = {
    limit?: number;
    random?: boolean;
    showCatalogLink?: boolean;
}

export const ProductList = ({ limit, random = false, showCatalogLink = false }: ProductListProps) =>{
    const [products, setProducts] = useState<GetProduct[]>([]);
    const [productsTemp, setProductsTemp] = useState<GetProduct[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const{ filterGender } = useProductStore(state=>state)

    useEffect(()=>{
        const getLoadedProducts = async()=>{
            try {
                const resp = await getProducts();

                setProducts(resp)
                setProductsTemp(resp)
            } finally {
                setIsLoading(false);
            }
        }
        getLoadedProducts();

    },[])

    useEffect(()=>{
        if(filterGender == 'all'){
            setProductsTemp(products)
        }else{
            const filtedproducts = products.filter((product:GetProduct) => product.gender.name === filterGender);
            setProductsTemp(filtedproducts)
        }
    },[filterGender, products]);

    const displayedProducts = useMemo(() => {
        const selectedProducts = random
            ? [...productsTemp].sort(() => Math.random() - 0.5)
            : productsTemp;

        return selectedProducts.slice(0, limit);
    }, [productsTemp, limit, random]);

    return (
        <>
            {isLoading ? (
                <section className="mx-auto flex min-h-80 items-center justify-center p-4" aria-live="polite" aria-label="Cargando productos">
                    <SpinnerLoading color="#000000" size={48} />
                </section>
            ) : (
                <>
                    <section className="max-w-6xl mx-auto p-4 grid grid-cols-2 md:grid-cols-3 gap-6">
                        { displayedProducts.map(product=>(
                            <ProductItem key={product.id} product={product}/>
                        ))}                
                    </section>

                    {showCatalogLink && (
                        <div className="pb-8 text-center">
                            <Link
                                href="/listproducts"
                                className="inline-flex rounded-md bg-[#0e7675] px-6 py-3 font-semibold text-white transition-colors hover:bg-gray-800"
                            >
                                Ver catálogo completo
                            </Link>
                        </div>
                    )}
                </>
            )}
        </>
    )
}

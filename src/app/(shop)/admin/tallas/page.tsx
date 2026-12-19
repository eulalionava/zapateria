'use client'
import { useCallback, useEffect, useState } from 'react'
import Swal from 'sweetalert2'

import { getCategories, getGenders, getTotalSizeByGender } from '@/src/actions';
import { Category, Gender } from '@/src/interfaces';
import { useForm } from 'react-hook-form';
import { IoArrowBackCircle } from "react-icons/io5";
import { SpinnerLoading } from '@/src/components/SpinnerLoading';
import { ModalProductosBySize } from '@/src/modals/ModalProductosBySize';

const FILTERS_STORAGE_KEY = 'admin-tallas-filters';

export default function TallasPage(){
  const [genders,setGenders] = useState<Gender[]>([]);
  const [categories,setCategories] = useState<Category[]>([]);
  const [totalSizes, setTotalSizes] = useState<Record<string, number>>({});
  const [category,setCategory] = useState('');
  const [gender,setGender] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeModal, setActiveModal] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');

  const { handleSubmit } = useForm();

  const loadSizes = useCallback(async (selectedGender: string, selectedCategory: string) => {
    setTotalSizes({});
    setLoading(true);

    try {
      const resp = await getTotalSizeByGender(selectedGender, selectedCategory);
      setTotalSizes(resp ?? {});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(()=>{
    const getActions = async()=>{

        const [getGendersResponse, getCategoriesResponse] = await Promise.all([
          getGenders(),
          getCategories(),
        ]);
        setGenders(getGendersResponse);
        setCategories(getCategoriesResponse);

        const savedFilters = localStorage.getItem(FILTERS_STORAGE_KEY);
        if (!savedFilters) return;

        try {
          const { gender: savedGender, category: savedCategory } = JSON.parse(savedFilters) as {
            gender?: unknown;
            category?: unknown;
          };

          if (typeof savedGender !== 'string' || savedGender === '') return;

          const categoryFilter = typeof savedCategory === 'string' ? savedCategory : '';
          setGender(savedGender);
          setCategory(categoryFilter);
          void loadSizes(savedGender, categoryFilter);
        } catch {
          localStorage.removeItem(FILTERS_STORAGE_KEY);
        }
    }
    void getActions();
    
  },[loadSizes]);

  const onSubmit = async() => {
    if(gender === '') return Swal.fire('Busqueda invalida','Seleciona el genero como minimo filtro de tu busqueda','error');

    localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify({ gender, category }));
    await loadSizes(gender, category);
  }

  const onHandleSizeClick  = (size: string) => {
    setSelectedSize(size);
    setActiveModal(true);
  }

  return (
    <>
    {activeModal && <ModalProductosBySize desactivar={()=>setActiveModal(false)} gender={gender} category={category} size={selectedSize} />}

    <div className='bg-gradient-to-r from-teal-300 to-red-300 min-h-screen p-1'>
      <div className="flex items-center mb-4">
        <IoArrowBackCircle size={30} color='black'/>
        <h1 className='flex-1 text-2xl font-bold text-center text-white'>Administrar Tallas</h1>
      </div>
      <section>
        <form
          className='w-full'
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="max-w-sm mx-auto space-y-2">
          <select className="w-full h-10 font-bold text-sm text-black bg-white rounded-md shadow-md" value={gender} onChange={(e)=>setGender(e.target.value)}>
              <option value="">Seleccion el genero</option>
              {genders.map((gender:Gender)=>(
                  <option value={gender.id} key={gender.id}>{gender.name}</option>
              ))}
          </select>

          <select className="w-full h-10 font-bold text-sm text-black bg-white rounded-md shadow-md" value={category} onChange={(e)=>setCategory(e.target.value)}>
              <option value="">Seleccion la categoria</option>
              {categories.map((category:Category)=>(
                  <option value={category.id} key={category.id}>{category.name}</option>
              ))}
          </select>
          <input 
            type="submit"
            value="Buscar" 
            className='w-full h-10 font-bold text-sm text-white bg-black cursor-pointer rounded-md'
          />
          </div>
          { 
          loading ? (
            <div className='text-md font-bold text-white text-xl rounded-m p-2 m-2'>
              <SpinnerLoading size={50} color='white'/>
            </div>
          )
          :(
            <div>
              {Object.keys(totalSizes).length > 0 ? (
                <div className='grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'>
                  {Object.keys(totalSizes).map((size) => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => onHandleSizeClick(size)}
                      className='flex min-h-28 w-full flex-col items-center justify-between rounded-md bg-black p-3 text-lg font-bold text-white shadow-2xl transition-transform hover:scale-[1.03] focus:outline-none focus:ring-4 focus:ring-white/70 sm:min-h-32 sm:text-xl'
                    >
                      <span className="text-2xl sm:text-[35px]">{size}</span>
                      <span className="rounded-full bg-green-400 px-3 py-1 text-base font-bold text-gray-700 shadow-2xl sm:text-[35px]">{totalSizes[size]}</span>
                    </button>
                  ))}
                </div>
              ):(
                <p className='text-md font-bold text-white text-xl rounded-md bg-amber-700 p-2 m-2'>No se encontraron tallas para el genero seleccionado</p>
              )}
            </div>
          )
          }
        </form>
      </section>
    </div>
    </>
  )
}

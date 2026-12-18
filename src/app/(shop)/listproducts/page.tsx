
import { ProductList } from "@/src/components/product/productList";
import { FilterGender } from "@/src/components/filterGender";

export default function ListProducts() {

  return (
    <div className="bg-gray-100 font-sans">
      
      <div>
        {/* <ItemPromotion/> */}
        <FilterGender/>
        <ProductList/>
      </div>
      
    </div>

  );
}

// About 25 steps: $100K steps to $1M, then wider steps up to $50M.
export const salePrices=[400000,500000,600000,700000,800000,900000,1000000,1250000,1500000,1750000,2000000,2500000,3000000,3500000,4000000,5000000,6000000,7500000,8000000,10000000,15000000,20000000,30000000,50000000];
export const rentalPrices=[2000,2500,3000,3500,4000,4500,5000,6000,7500,10000,12500,15000,20000,25000,35000,50000,75000,100000];
export function searchPriceLabel(value:number,rental=false){return rental?`$${value.toLocaleString('en-US')} / month`:value>=1000000?`$${value/1000000}M`:`$${value/1000}K`;}

export const priceFloor = {SALE: 400000, RENT: 2000} as const;
function ranges(type: keyof typeof priceFloor, steps: number[]) {
 const amounts = [priceFloor[type], ...steps];
 const label = (n:number) => type === 'RENT' ? '$'+n.toLocaleString('en-US') : searchPriceLabel(n).replace('K','k');
 const open = (min:number) => ({min, max:undefined, label:label(min)+'+'});
 return [open(amounts[0]), ...amounts.map((min,i)=>{
   const max = amounts[i+1];
   return max ? {min,max,label:label(min)+'–'+label(max)} : open(min);
 })];
}
export const priceRanges = {
 SALE: ranges('SALE',[500000,700000,800000,1000000,1500000,3000000,5000000,8000000,10000000]),
 RENT: ranges('RENT',[2500,3500,5000])
};

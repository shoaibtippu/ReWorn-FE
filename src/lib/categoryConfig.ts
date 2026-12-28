export type CategoryGroup =
  | 'clothing'
  | 'bottoms'
  | 'shoes'
  | 'kids-shoes'
  | 'kids'
  | 'bags'
  | 'accessories'
  | 'other';

export interface CategoryFieldConfig {
  group: CategoryGroup;
  sizeLabel: string;
  sizePlaceholder: string;
  sizeOptions: string[] | null;
  showMeasurements: boolean;
  colorLabel: string;
}

const MENS_CLOTHING   = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const WOMENS_CLOTHING = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
const BOTTOMS_MEN     = ['28', '30', '32', '34', '36', '38', '40'];
const BOTTOMS_WOMEN   = ['24', '26', '28', '30', '32', '34'];
const SHOES_ADULT     = ['UK 3','UK 4','UK 5','UK 6','UK 7','UK 8','UK 9','UK 10','UK 11','UK 12'];
const SHOES_KIDS      = ['UK 10C','UK 11C','UK 12C','UK 13C','UK 1','UK 2','UK 3','UK 4','UK 5','UK 6'];
const KIDS_AGES       = ['0–6m','6–12m','1–2y','2–3y','3–4y','4–5y','5–6y','6–7y','7–8y','8–9y','10–11y','12–13y'];
const KIDS_BOTTOMS    = KIDS_AGES; // kids bottoms still sized by age

function isShoe(name: string)    { return /shoe|boot|sandal|sneaker|heel|loafer|slipper|mule|pump|footwear/i.test(name); }
function isBottom(name: string)  { return /jeans?|denim|trouser|pant|lower|shorts?|skirt|bottom/i.test(name); }
function isBag(name: string)     { return /bag|purse|handbag|clutch|backpack|wallet|tote|satchel|pouch/i.test(name); }
function isAccessory(name: string) {
  return /cap|hat|scarv?|jewel|ring|necklace|bracelet|earring|bangle|watch|chain|pendant|glass|sunglass|belt|tight|sock|glove|accessori/i.test(name);
}

export interface CategoryMeta {
  subcategoryName: string;
  parentName?: string;    // Men | Women | Kids
  groupName?: string;     // Tops | Bottoms | Shoes | Accessories …
}

export function getCategoryConfig({ subcategoryName, parentName, groupName }: CategoryMeta): CategoryFieldConfig {
  const parent  = (parentName  ?? '').toLowerCase();
  const group   = (groupName   ?? '').toLowerCase();
  const sub     = subcategoryName.toLowerCase();

  const isKids    = /^kid/.test(parent);
  const isMen     = /^men/.test(parent);
  const isWomen   = /^wom/.test(parent);

  // Shoes — check subcategory name or the group name
  const shoeMatch = isShoe(sub) || isShoe(group);
  if (shoeMatch) {
    return isKids
      ? { group: 'kids-shoes', sizeLabel: 'UK Kids Size', sizePlaceholder: '', sizeOptions: SHOES_KIDS, showMeasurements: false, colorLabel: 'Colour' }
      : { group: 'shoes', sizeLabel: 'UK Shoe Size', sizePlaceholder: '', sizeOptions: SHOES_ADULT, showMeasurements: false, colorLabel: 'Colour' };
  }

  // Bags
  if (isBag(sub) || isBag(group)) {
    return { group: 'bags', sizeLabel: 'Dimensions (optional)', sizePlaceholder: 'e.g. 30 × 20 × 10 cm', sizeOptions: null, showMeasurements: false, colorLabel: 'Colour / Material' };
  }

  // Accessories
  if (isAccessory(sub) || isAccessory(group)) {
    return { group: 'accessories', sizeLabel: 'Size (optional)', sizePlaceholder: 'e.g. One size, adjustable…', sizeOptions: null, showMeasurements: false, colorLabel: 'Colour / Material' };
  }

  // Kids — everything else uses age groups
  if (isKids) {
    const kidsBottom = isBottom(sub) || isBottom(group);
    return {
      group: 'kids',
      sizeLabel: kidsBottom ? 'Age / Size' : 'Age / Size',
      sizePlaceholder: '',
      sizeOptions: kidsBottom ? KIDS_BOTTOMS : KIDS_AGES,
      showMeasurements: false,
      colorLabel: 'Colour',
    };
  }

  // Bottoms
  if (isBottom(sub) || isBottom(group)) {
    return {
      group: 'bottoms',
      sizeLabel: 'Waist Size',
      sizePlaceholder: '',
      sizeOptions: isMen ? BOTTOMS_MEN : BOTTOMS_WOMEN,
      showMeasurements: false,
      colorLabel: 'Colour',
    };
  }

  // Clothing (tops, dresses, outerwear, nightwear, activewear …)
  const clothingMatch =
    /top|shirt|blouse|sweater|sweatshirt|hoodie|jacket|coat|blazer|outerwear|dress|dungaree|jumpsuit|co.?ord|kurta|shalwar|kameez|abaya|dupatta|suit|nightwear|innerwear|swimwear|activewear|fragrances?|new arrival/i
      .test(sub + ' ' + group);

  if (clothingMatch || sub.length > 0) {
    return {
      group: 'clothing',
      sizeLabel: 'Size',
      sizePlaceholder: '',
      sizeOptions: isMen ? MENS_CLOTHING : WOMENS_CLOTHING,
      showMeasurements: !isMen, // show measurements for women/ungendered
      colorLabel: 'Colour',
    };
  }

  return { group: 'other', sizeLabel: 'Size (optional)', sizePlaceholder: 'Enter size…', sizeOptions: null, showMeasurements: false, colorLabel: 'Colour' };
}

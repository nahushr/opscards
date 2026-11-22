import { ViewPackageDetails, ViewUserDetails, ViewUserGroupDetails, ProductDetailsPhotoGallery } from "@simplishelf/opscards";
import type { ComponentDoc } from "../types";
import { sampleProductImageGalleryLabels, sampleProductStockLocationLabels } from "./Products/data";
import { sampleUserProfileCardLabels, sampleUserGroupLabels } from "./User/data";

const packageData = { name:"Heavy-duty insulated shipper", type:"Fragile", length:60, breadth:40, height:35, maxWeight:18, capacity:24, packingWeightLimit:15, currency:"USD", pricePerUnit:24.95, notes:"Keep dry and handle with care.", createdBy:{name:"Sofia Bennett",email:"catalog@example.com"}, createdAt:"2026-09-18T13:45:00.000Z", modifiedBy:{name:"Maya Chen",email:"maya.chen@example.com"}, modifiedAt:"2026-10-29T17:20:00.000Z", images:{main:"/products/packing-kit.svg", front:"/products/outerwear-rack.jpg"}, locations:[{id:1,name:"Austin Distribution Center",packageQuantity:40},{id:2,name:"Toronto North Warehouse",packageQuantity:25}] };
const packageLabels = {
  title: "Package details",
  packageSubtitle: "Specifications, dimensions, weight capacity, and unit pricing",
  notesTitle: "Package notes",
  notesSubtitle: "Storage, packing, and handling notes",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  images: "Package images",
  imagesSubtitle: "Visual angles and product packaging photos",
  locations: "Pickup locations & inventory",
  locationsSubtitle: "Available box quantities across distribution centers and regional hubs",
  name: "Package name",
  type: "Package type",
  length: "Length (cm)",
  breadth: "Breadth (cm)",
  height: "Height (cm)",
  maxWeight: "Max weight (kg)",
  capacity: "Capacity (items)",
  packingWeightLimit: "Packing weight limit (kg)",
  currency: "Currency",
  pricePerUnit: "Price per unit",
  empty: "—",
};
const identityLabels = {title:"User details",description:"Profile, address and access",information:"Personal information",notes:"Notes",permissions:"Assigned permissions",groups:"Groups",members:"Members",name:"Group name",groupDescription:"Description",empty:"—"};
const profile = { firstName:"Alex", lastName:"Vance", email:"alex@example.com", phone:"+1 512 555 0194", role:"Manager", dateOfBirth:"1990-01-01", addresses:[{addressNickName:"Home", streetAddress:"400 Congress Avenue", city:"Austin", state:"TX", postalCode:"78701", country:"US"}], labels:sampleUserProfileCardLabels };
const permissions = [{id:1,name:"View products"},{id:2,name:"Manage orders"}];
const groups = [{id:1,name:"Store managers",description:"Regional store access",memberCount:12}];
const groupData = {name:"Store managers",description:"Regional store access",notes:"Access for store operations.",permissions,members:[{id:1,name:"Alex Vance"},{id:2,name:"Jordan Rivera"}]};
const groupViewLabels = {...identityLabels, title:"User group details", description:"Group information and access", information:"Group information"};
export const packageDetailsDoc: ComponentDoc = {id:"view-package-details", name:"ViewPackageDetails", category:"Product", description:"Read-only package specifications, images, location inventory, notes, and created/modified user audit details.", tags:["Packages", "Details"], props:[{name:"data",type:"ViewPackageDetailsData",required:true,description:"Package specifications, image sources, location inventory, notes, creator/modifier identity, and timestamps."},{name:"labels / audit / imageGalleryLabels / locationLabels",type:"ViewPackageDetailsLabels / AuditTrailCardLabels / ProductImageGalleryLabels / ProductStockLocationListLabels",required:true,description:"All caller-supplied display copy, audit labels, gallery labels, and location labels."}], code:`import { ViewPackageDetails } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\nconst data = ${JSON.stringify(packageData,null,2)};\nconst labels = ${JSON.stringify(packageLabels,null,2)};\nconst imageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels,null,2)};\nconst locationLabels = ${JSON.stringify(sampleProductStockLocationLabels,null,2)};\nexport default function Example() { return <ViewPackageDetails data={data} labels={labels} imageGalleryLabels={imageGalleryLabels} locationLabels={locationLabels} />; }`, render:()=> <ViewPackageDetails data={packageData} labels={packageLabels} imageGalleryLabels={sampleProductImageGalleryLabels} locationLabels={sampleProductStockLocationLabels} />};
export const identityDetailsDocs: ComponentDoc[] = [
  {id:"view-user-details",name:"ViewUserDetails",category:"User",description:"Read-only user profile, permissions, and groups.",tags:["Users", "Details"],props:[{name:"profile / labels / groupLabels",type:"UserProfileCardProps / ViewIdentityLabels / UserGroupCardLabels",required:true,description:"Caller-owned profile data and display labels."},{name:"permissions / groups",type:"IdentityPermission[] / IdentityGroup[]",required:false,description:"Assigned permissions and groups."}],code:`import { ViewUserDetails } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\nconst profile = ${JSON.stringify(profile,null,2)};\nconst labels = ${JSON.stringify(identityLabels,null,2)};\nconst groupLabels = ${JSON.stringify(sampleUserGroupLabels,null,2)};\nconst permissions = ${JSON.stringify(permissions,null,2)};\nconst groups = ${JSON.stringify(groups,null,2)};\nexport default function Example() { return <ViewUserDetails profile={profile} labels={labels} groupLabels={groupLabels} permissions={permissions} groups={groups} />; }`,render:()=> <ViewUserDetails profile={profile} labels={identityLabels} groupLabels={sampleUserGroupLabels} permissions={permissions} groups={groups} />},
  {id:"view-user-group-details",name:"ViewUserGroupDetails",category:"User",description:"Read-only group information, notes, permissions, and members.",tags:["Groups", "Details"],props:[{name:"data / labels",type:"ViewUserGroupDetailsData / ViewIdentityLabels",required:true,description:"Caller-owned group data and display labels."}],code:`import { ViewUserGroupDetails } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\nconst data = ${JSON.stringify(groupData,null,2)};\nconst labels = ${JSON.stringify(groupViewLabels,null,2)};\nexport default function Example() { return <ViewUserGroupDetails data={data} labels={labels} />; }`,render:()=> <ViewUserGroupDetails data={groupData} labels={groupViewLabels} />},
];
const photos = {
  main: "/products/quilted-jacket.jpg",
  top: "/products/outerwear-rack.jpg",
  bottom: "/products/field-jacket.svg",
  front: "/products/quilted-jacket.jpg",
  back: "/products/outerwear-rack.jpg",
  right: "/products/field-jacket.svg",
  left: "/products/quilted-jacket.jpg",
  details: "/products/outerwear-rack.jpg",
  defect: "/products/field-jacket.svg",
  additional1: "/products/quilted-jacket.jpg",
  additional2: "/products/outerwear-rack.jpg",
  additional3: "/products/field-jacket.svg",
};
const photoTitle = "Thermal Shell Heavyweight Parka";
const photoSectionTitle = "Images";
export const photoGalleryDoc: ComponentDoc = {id:"product-details-photo-gallery",name:"ProductDetailsPhotoGallery",category:"Product",description:"Product image section styled to match the expanded variant card in ViewProductDetails, with the full image set shown as selectable thumbnails.",tags:["Images", "Gallery"],props:[{name:"images",type:"ProductGalleryImageSource",required:true,description:"The complete image collection for the product or variant; every provided image is shown in the gallery."},{name:"labels",type:"ProductImageGalleryLabels",required:true,description:"Gallery title, image names, accessibility copy, and fallback labels."},{name:"sectionTitle",type:"string",required:false,description:"Optional heading for the bordered image section. Defaults to labels.galleryTitle."},{name:"title / productId / variantId / variantLabel",type:"string / number",required:false,description:"Optional product and variant identity used for accessible image text."}],code:`import { ProductDetailsPhotoGallery } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\nconst images = ${JSON.stringify(photos, null, 2)};\nconst labels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};\nconst title = ${JSON.stringify(photoTitle)};\nconst sectionTitle = ${JSON.stringify(photoSectionTitle)};\nexport default function Example() { return <ProductDetailsPhotoGallery images={images} labels={labels} title={title} sectionTitle={sectionTitle} />; }`,render:()=> <ProductDetailsPhotoGallery images={photos} labels={sampleProductImageGalleryLabels} title={photoTitle} sectionTitle={photoSectionTitle} />};

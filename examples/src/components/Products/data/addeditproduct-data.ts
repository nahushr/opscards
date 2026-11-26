import { productFormCards, productFormTestData, addEditProductDataExample } from "@simplishelf/opscards";
import { pickupLocationExternalIdentifierOptions, tableGridLabels } from "../../Tables/data";
import { sampleFulfillmentCenterDetailsCardLabels } from "../../FulfillmentCenters/data/fulfillmentcenterdetailscard-data";
import { sampleProductImageGalleryLabels } from "./productimagegallery-data";

export const addEditProductData = {
  cards: productFormCards,
  testData: productFormTestData,
  preview: addEditProductDataExample,
  gridLabels: tableGridLabels,
  imageGalleryLabels: sampleProductImageGalleryLabels,
  locationDetailsLabels: sampleFulfillmentCenterDetailsCardLabels,
  externalIdentifierOptions: pickupLocationExternalIdentifierOptions,
};

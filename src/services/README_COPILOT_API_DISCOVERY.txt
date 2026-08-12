# API Discovery Note

- The user wants to fetch discount/offer data from `/admin/offer-and-discount` using AdminServices abstraction.
- No function in AdminServices directly maps to this endpoint or a similar name.
- The closest functions are TEMPLATE_SEVEN_GET_ALL_OFFER (uses `/admin/template-seven/offer-top`) and TEMPLATE_SEVEN_GET_OFFER_BOTTOM (uses `/admin/template-seven/offer-bottom`).
- There is no `OFFER_AND_DISCOUNT` or similar in apiEndPoints or AdminServices.
- If the user expects `/admin/offer-and-discount` to be used, a new function should be added to AdminServices for this endpoint.
- Recommend: Add a function like `export const GET_ALL_OFFER_AND_DISCOUNT = (payload: ICommonPagination) => serviceMaker(`${apiEndPoints.OFFER_AND_DISCOUNT}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)` and add `OFFER_AND_DISCOUNT: 'admin/offer-and-discount'` to apiEndPoints if not present.
- Otherwise, clarify with the user which existing endpoint/function to use.

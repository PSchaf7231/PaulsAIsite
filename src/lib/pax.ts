import samples from "./sample-listings.json";
import {eligibleListing,type Listing } from "./listings";
export type Preference = { area?: string; areas?:string[]; baths?:number; propertyType?:"HOUSE"|"CONDO"|"TOWNHOUSE"|"VILLA"|"MULTIFAMILY"|"LAND"|"OTHER"; mustHaves?:string[]; dealBreakers?:string[]; movingReason?:string; notes?:string; minPrice?: number; maxPrice?: number; beds?: number; type?: "SALE"|"RENT"|"COMMERCIAL"; timeline?: string; intent?: "BUYER"|"SELLER"|"RENTER"|"BROWSING"; preApproved?: boolean };
export type ChatMessage = { id: string; role: "user"|"assistant"; text: string; at: string };
export type Contact = { name?: string; email?: string; phone?: string };
export type ActionKind = "CONTACT"|"SEARCH"|"CALL"|"SHOWING"|"VALUATION";
export type PendingAction = { id:string; kind:ActionKind; contact:Contact; preferredTime?:string; listingSlug?:string; address?:string; preferences:Preference; status:"pending"|"confirmed"|"declined"; createdAt:string };
export type PaxEvent = { kind:string; at:string; listingSlug?:string; detail?:string };
export type Notification = { id:string; integration?:"meta"|"ghl"; payload?:Record<string,unknown>; channel?:"email"|"sms"; audience?:"agent"|"lead"; to?:string; reason:string; summary:string; status:"pending"|"sent"|"unconfigured"|"retry"|"failed"|"preview"|"manual"|"cancelled"; attempts:number; nextAttemptAt:string; providerId?:string };
export type PageAction={id:string;turnId:string;kind:"photos"|"overview"|"interior"|"outdoor"|"practical"|"location"|"next";from:string;target?:string};
export type PaxState = {
 listingRecords?:Listing[];feedMode?:"live"|"sample"|"unavailable";feedCheckedAt?:string;feedHasMore?:boolean;
 pageAction?:PageAction;
 leadOrigin?:"PAX_CHAT"|"FACEBOOK_FORM"|"WEBSITE";seller?:{address?:string;timeline?:string;reason?:string;alsoBuying?:boolean};
 compared?:string[];hasMoreResults?:boolean;alertRequested?:boolean;
 concierge?:{likes:string[];visits:string[];places?:{name:string;city?:string;address?:string;about?:string;sentAt:string;lastSentAt?:string;turnId?:string;feedback?:"liked"|"disliked";feedbackAt?:string}[]};
 currentPage?:{listingSlug?:string;area?:string};
 matchNotes?:Record<string,string[]>;listingAlerts?:{at:string;slugs:string[]}[];
 source?:"WEBSITE"|"FACEBOOK_FORM"; wanted?:string; communicationConsent?:{sms:boolean;email:boolean;at:string;method:string}; activity?:{visits:string[];seconds:number;dismissedUntil:number;lastOfferAt:number}; facebook?:{leadId:string;formId:string;pageId:string;status:"pending"|"processed"|"failed";fieldData?:Record<string,string>;submittedAt?:string;adId?:string;lastError?:string;attempts:number;nextAttemptAt:string};
 id:string; createdAt:string; updatedAt:string; messages:ChatMessage[]; preferences:Preference;
 results:string[]; viewed:string[]; saved:string[]; actions:PendingAction[]; events:PaxEvent[];
 lead?:Contact & {id:string;capturedAt:string};
 searches:{id:string;preferences:Preference;status:"SAMPLE_ONLY"|"ACTIVE_SAMPLE"|"ACTIVE"|"PAUSED_SAMPLE";unsubscribeToken?:string;seenListingIds?:string[];createdAt:string}[];
 appointments:{id:string;kind:"CALL"|"SHOWING";preferredTime:string;status:"REQUESTED"|"CONFIRMED";confirmedAt?:string;createdAt:string}[];
 consultations?:{name:string;phone:string;email:string;intent:"Buying"|"Selling"|"Renting";message:string;sms_consent:boolean;page_url:string;timestamp:string}[];
 notifications:Notification[]; processedTurns:string[]; lastAskTurn:number; declinedAtTurn:number;
};
export type PublicPaxState=Omit<PaxState,"consultations"|"id"|"notifications"|"processedTurns"|"lastAskTurn"|"declinedAtTurn">;
export function publicPaxState(state:PaxState):PublicPaxState {
 const {consultations,id,notifications,processedTurns,lastAskTurn,declinedAtTurn,...visible}=state;
 void consultations;void id;void notifications;void processedTurns;void lastAskTurn;void declinedAtTurn;
 return {...visible,listingRecords:(state.listingRecords||(state.feedMode==="live"||state.feedMode==="unavailable"?[]:samples as Listing[])).filter(eligibleListing)};
}

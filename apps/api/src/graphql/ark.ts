export const arkTypeDefs=/* GraphQL */`
 type ArkSettings { selected:Boolean! model:String! keyConfigured:Boolean! testedAt:String baseUrl:String! }
 input ArkSettingsInput { selected:Boolean! model:String! apiKey:String clearKey:Boolean }
 extend type Query { adminArkSettings:ArkSettings! }
 extend type Mutation { adminSaveArkSettings(input:ArkSettingsInput!):ArkSettings! adminTestArk:AdminConnectionTest! }
`;
export {arkQueries,arkMutations} from '../controllers/ark.controller.js';

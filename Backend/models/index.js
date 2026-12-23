const { dbMain, dbHttp } = require("../config/db");
const JavascriptTopicSchema = require("./JavascriptTopic");
const HttpTopicSchema = require("./HttpTopic");

// A. JavaScript Models (Connected to 'DevAtlas')
const JsFundamentalsModel = dbMain.model("JsFundamental", JavascriptTopicSchema, "js_01_fundamentals");
const JsFlowControlModel  = dbMain.model("JsFlowControl", JavascriptTopicSchema, "js_flow_control");
const JsFunctionsModel    = dbMain.model("JsFunctions",   JavascriptTopicSchema, "js_functions");
const JsObjectsModel      = dbMain.model("JsObjects",     JavascriptTopicSchema, "js_objects_classes");
const JsArraysModel       = dbMain.model("JsArrays",      JavascriptTopicSchema, "js_arrays");
const JsUtilitiesModel    = dbMain.model("JsUtilities",   JavascriptTopicSchema, "js_utilities");
const JsES6Model          = dbMain.model("JsES6",         JavascriptTopicSchema, "js_es6_features");
const JsDOMModel          = dbMain.model("JsDOM",         JavascriptTopicSchema, "js_dom");
const JsAsyncModel        = dbMain.model("JsAsync",       JavascriptTopicSchema, "js_03_async");
const JsStorageModel      = dbMain.model("JsStorage",     JavascriptTopicSchema, "js_storage_json");
const JsModulesModel      = dbMain.model("JsModules",     JavascriptTopicSchema, "js_modules");
const JsErrorsModel       = dbMain.model("JsErrors",      JavascriptTopicSchema, "js_errors");

// B. HTTP Models (Connected to 'DevAtlas_HTTP')
const HttpIntroModel   = dbHttp.model("HttpIntro",   HttpTopicSchema, "http_intro");
const HttpMethodsModel = dbHttp.model("HttpMethods", HttpTopicSchema, "http_methods");
const HttpStatusModel  = dbHttp.model("HttpStatus",  HttpTopicSchema, "http_status_codes");
const HttpHeadersModel = dbHttp.model("HttpHeaders", HttpTopicSchema, "http_headers");

module.exports = {
  // JS Models
  JsFundamentalsModel,
  JsFlowControlModel,
  JsFunctionsModel,
  JsObjectsModel,
  JsArraysModel,
  JsUtilitiesModel,
  JsES6Model,
  JsDOMModel,
  JsAsyncModel,
  JsStorageModel,
  JsModulesModel,
  JsErrorsModel,
  // HTTP Models
  HttpIntroModel,
  HttpMethodsModel,
  HttpStatusModel,
  HttpHeadersModel,
};

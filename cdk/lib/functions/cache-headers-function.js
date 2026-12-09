/* eslint-disable no-unused-vars */
function getExtension(uri) {
  var lastDot = uri.lastIndexOf(".");

  return lastDot === -1 ?
    "" :
    uri.slice(lastDot + 1)
      .toLowerCase();
}

function handler(event) {
  var request = event.request;
  var response = event.response;
  var uri = request.uri;
  var extension = getExtension(uri);
  var cacheControl = "public, max-age=3600";

  if (uri === "/" || extension === "html" || extension === "") {
    cacheControl = "no-cache";
  }
  else if (uri.indexOf("/assets/") === 0) {
    cacheControl = "public, max-age=31536000, immutable";
  }
  else if (uri.indexOf("/fonts/") === 0) {
    cacheControl = "public, max-age=2592000";
  }
  else if (extension === "mp4" || isImageExtension(extension)) {
    cacheControl = "public, max-age=604800";
  }

  response.headers["cache-control"] = { value: cacheControl };

  switch (extension) {
    case "txt": {
      response.headers["content-type"] = { value: "text/plain; charset=utf-8" };
      break;
    }
    case "webp": {
      response.headers["content-type"] = { value: "image/webp" };
      break;
    }
    case "woff2": {
      response.headers["content-type"] = { value: "font/woff2" };
      break;
    }
    default: {
      break;
    }
  }

  if (isRobotsBlockedUri(uri) || response.statusCode >= 400) {
    response.headers["x-robots-tag"] = { value: "noindex, nofollow" };
  }

  return response;
}

function isImageExtension(extension) {
  return [
    "gif",
    "ico",
    "jpeg",
    "jpg",
    "png",
    "svg",
    "webp",
  ].includes(extension);
}

function isRobotsBlockedUri(uri) {
  return [
    "/404.html",
    "/amadeusz_mileszko_cv.pdf",
    "/profil",
    "/profil/index.html",
  ].includes(uri);
}

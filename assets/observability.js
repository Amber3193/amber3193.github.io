/* Privacy-limited site observability.
 * PostHog: anonymous pageviews/pageleaves + Web Vitals only. No autocapture,
 * no user identification, no custom events, no session replay.
 * URLs are reduced to origin + pathname before leaving the browser.
 * Sentry: browser errors only. No tracing, replay, user data, breadcrumbs,
 * query strings, fragments, request bodies, headers or cookies.
 */
(function (w, d) {
  "use strict";
  if (w.__AMBER_OBSERVABILITY__) return;
  w.__AMBER_OBSERVABILITY__ = true;

  var host = location.hostname.replace(/^www\./, "");
  if (host !== "amber319.com") return;

  // Sentry Browser SDK: error monitoring only; intentionally no tracing/replay.
  sentry.onload = function () {
    if (!w.Sentry || !w.Sentry.init) return;
    w.Sentry.init({
      dsn: "https://c79c9e0dfabf39b6d095b6a8b64404ca@o4512432131014656.ingest.us.sentry.io/4512622401290240",
      sendDefaultPii: false,
      tracesSampleRate: 0,
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 0,
      beforeBreadcrumb: function () { return null; },
      beforeSend: function (event) {
        if (event.user) delete event.user;
        if (event.request) {
          event.request.url = location.origin + location.pathname;
          delete event.request.query_string;
          delete event.request.data;
          delete event.request.cookies;
          delete event.request.headers;
        }
        if (event.extra) delete event.extra;
        if (event.message) event.message = "[redacted]";
        if (event.exception && event.exception.values) {
          event.exception.values.forEach(function (item) {
            if (item.value) item.value = "[redacted]";
          });
        }
        if (event.logentry) {
          if (event.logentry.message) event.logentry.message = "[redacted]";
          if (event.logentry.formatted) event.logentry.formatted = "[redacted]";
        }
        if (event.contexts) {
          delete event.contexts.device;
          delete event.contexts.os;
        }
        return event;
      }
    });
  };
  var sentry = d.createElement("script");
  sentry.src = "https://browser.sentry-cdn.com/11.28.0/bundle.min.js";
  sentry.integrity = "sha384-OmmbY0nBQwYqgYO57W0pUc1yLQVvBfDvateznAdIyDHQoP+WZCJu5SpqgS9T6weB";
  sentry.crossOrigin = "anonymous";
  sentry.async = true;
  d.head.appendChild(sentry);

  // PostHog: page-level analytics only. Never capture clicks, forms or text.
  !function(t,e){var o,n,p,r;e.__SV||(w.posthog&&w.posthog.__loaded)||(w.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=d.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=d.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+" (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(d,w.posthog||[]);
  w.posthog.init("phc_s3ZJXN6R7gbRxnB9QiEJx3zZwjdfraqaUxSUCjvG5GXB", {
    api_host: "https://us.i.posthog.com",
    defaults: "2026-08-30",
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: true,
    capture_performance: { web_vitals: true },
    disable_session_recording: true,
    before_send: function (event) {
      if (!event || !event.properties) return event;
      var props = event.properties;
      ["$current_url", "$pathname", "$referrer"].forEach(function (key) {
        if (typeof props[key] !== "string") return;
        try {
          var u = new URL(props[key], location.origin);
          props[key] = u.origin + u.pathname;
        } catch (_) { delete props[key]; }
      });
      delete props.$search_engine;
      return event;
    }
  });
})(window, document);

require.config({
    baseUrl: '/scripts',
    paths: {
        jquery: 'lib/jquery-3.7.1.min',
        bootstrap: 'lib/bootstrap.min'
    },
    shim: {
        bootstrap: { deps: ['jquery'] }
    }
});

require(['jquery', 'bootstrap', 'app/start'], function ($) {
    // app entry point
});

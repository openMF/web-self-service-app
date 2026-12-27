'use strict';

var assert = require('assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var root = path.join(__dirname, '..', 'app', 'src', 'loan-application');
var controller;
var angular = {
    module: function () {
        return {
            controller: function (name, dependencies) {
                controller = dependencies[dependencies.length - 1];
            }
        };
    }
};

vm.runInNewContext(fs.readFileSync(path.join(root, 'loan-application.component.js'), 'utf8'), {
    angular: angular
});

var navigated;
var scope = {};
var model = {};
controller.call(model, scope, function () {}, {}, {
    go: function (state) { navigated = state; }
}, {
    getClientId: function () { return { then: function () {} }; }
}, {
    loan: function () { throw new Error('Cancel must not submit a loan'); }
});
model.cancel();
assert.strictEqual(navigated, 'app.accounts');

var template = fs.readFileSync(path.join(root, 'loan-application.html'), 'utf8');
assert(/<md-button[^>]*type="button"[^>]*ng-click="vm.cancel\(\)"/.test(template),
    'Cancel must be a non-submit button wired to the cancel action');

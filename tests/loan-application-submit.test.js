'use strict';

var assert = require('assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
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

vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'app', 'src',
    'loan-application', 'loan-application.component.js'), 'utf8'), { angular: angular });

function exercise(success) {
    var callbacks;
    var destination;
    var submitted;
    var toastMessage;
    var toast = {
        content: function (message) { toastMessage = message; return this; },
        hideDelay: function () { return this; },
        position: function () { return this; }
    };
    var model = {};
    controller.call(model, {}, function () {}, {
        simple: function () { return toast; },
        show: function () {}
    }, {
        go: function (state) { destination = state; }
    }, {
        getClientId: function () { return { then: function () {} }; }
    }, {
        loan: function () {
            return {
                save: function (data) {
                    submitted = data;
                    return { $promise: { then: function (ok, fail) { callbacks = { ok: ok, fail: fail }; } } };
                }
            };
        }
    });
    model.clientId = 42;
    model.template = {
        termPeriodFrequencyType: { id: 1 },
        repaymentFrequencyType: { id: 2 },
        amortizationType: { id: 3 },
        interestType: { id: 4 },
        interestCalculationPeriodType: { id: 5 }
    };
    model.submit();
    assert.strictEqual(submitted.clientId, 42);
    assert.strictEqual(destination, undefined);
    if (success) {
        callbacks.ok();
        assert.strictEqual(destination, 'app.accounts');
        assert.strictEqual(toastMessage, 'Loan Application Submitted Successfully');
    } else {
        callbacks.fail();
        assert.strictEqual(destination, undefined);
        assert.strictEqual(toastMessage, 'Error Creating Loan Application');
    }
}

exercise(true);
exercise(false);

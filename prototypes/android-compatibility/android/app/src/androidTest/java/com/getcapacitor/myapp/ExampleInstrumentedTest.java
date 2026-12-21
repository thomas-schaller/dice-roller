package com.getcapacitor.myapp;

import static org.junit.Assert.*;

import android.app.Instrumentation;
import android.content.Intent;
import android.os.SystemClock;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.filters.SdkSuppress;
import androidx.test.platform.app.InstrumentationRegistry;
import fr.schaller.diceroller.compatibility.MainActivity;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class ExampleInstrumentedTest {
    private final Instrumentation instrumentation = InstrumentationRegistry.getInstrumentation();

    @Test
    public void useAppContext() {
        assertEquals("fr.schaller.diceroller.compatibility", instrumentation.getTargetContext().getPackageName());
    }

    /** Traverse le vrai pont JS -> Capacitor -> modules Java -> JS sur le téléphone. */
    @Test
    @SdkSuppress(minSdkVersion = 35)
    public void rollsThroughNativeBridge() throws Exception {
        Intent intent = new Intent(instrumentation.getTargetContext(), MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        MainActivity activity = (MainActivity) instrumentation.startActivitySync(intent);
        try {
            long deadline = SystemClock.elapsedRealtime() + 20000;
            while (!"true".equals(evaluate(activity,
                    "Boolean(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.DiceRoller)"))) {
                assertTrue("Le plugin DiceRoller n’est pas chargé", SystemClock.elapsedRealtime() < deadline);
                SystemClock.sleep(100);
            }
            evaluate(activity, """
                window.__diceBridgeTest = null;
                (async () => {
                    try {
                        const plugin = window.Capacitor.Plugins.DiceRoller;
                        let rolls = 0;
                        let rejected = 0;
                        function check(condition, message) {
                            if (!condition) throw new Error(message);
                        }
                        async function verify(groups) {
                            const result = await plugin.roll({ groups });
                            check(result.groups.length === groups.length, 'Nombre de groupes incorrect');
                            let total = 0;
                            result.groups.forEach((group, i) => {
                                const expected = groups[i];
                                const modifier = expected.modifier ?? 0;
                                check(group.faces === expected.faces && group.modifier === modifier, 'Mapping incorrect');
                                check(group.values.length === expected.quantity, 'Quantité incorrecte');
                                check(group.values.every(v => Number.isInteger(v) && v >= 1 && v <= expected.faces), 'Valeur hors limites');
                                const sum = group.values.reduce((a, b) => a + b, modifier);
                                check(group.total === sum, 'Total de groupe incorrect');
                                total += sum;
                            });
                            check(result.total === total, 'Total global incorrect');
                            rolls++;
                        }
                        for (const faces of [4, 6, 8, 10, 12, 20, 100]) {
                            await verify([{ faces, quantity: 3, modifier: -2 }]);
                        }
                        await verify([{ faces: 6, quantity: 3, modifier: 2 }, { faces: 8, quantity: 2, modifier: -1 }]);
                        await verify([{ faces: 4, quantity: 1 }, { faces: 100, quantity: 1, modifier: null }]);
                        await verify([{ faces: 6, quantity: 1, modifier: 2147483647 }]);
                        await verify([{ faces: 6, quantity: 1, modifier: -2147483648 }]);
                        await verify(Array.from({ length: 20 }, () => ({ faces: 100, quantity: 100, modifier: 2147483647 })));
                        const valid = { faces: 6, quantity: 1, modifier: 0 };
                        const invalid = [
                            {}, { groups: null }, { groups: 'invalid' }, { groups: [] },
                            { groups: Array.from({ length: 21 }, () => valid) },
                            ...[
                                null, {}, { ...valid, faces: 3 }, { ...valid, quantity: 0 },
                                { ...valid, quantity: 101 }, { ...valid, quantity: 1.5 },
                                { ...valid, quantity: '2' }, { ...valid, faces: true },
                                { ...valid, modifier: 2147483648 }, { ...valid, modifier: -2147483649 },
                                { ...valid, modifier: '2' }, { ...valid, modifier: 0.5 }
                            ].map(group => ({ groups: [group] }))
                        ];
                        for (const request of invalid) {
                            let failed = false;
                            try {
                                await plugin.roll(request);
                            } catch (error) {
                                check(error.code === 'INVALID_REQUEST', 'Code de rejet incorrect : ' + error);
                                failed = true;
                                rejected++;
                            }
                            check(failed, 'Requête invalide acceptée : ' + JSON.stringify(request));
                        }
                        // Vérifie aussi le formulaire et le rendu réels du prototype.
                        const first = document.querySelector('#groups fieldset');
                        first.querySelector('[name=quantity]').value = '3';
                        first.querySelector('[name=faces]').value = '20';
                        first.querySelector('[name=modifier]').value = '-2';
                        document.querySelector('#add-group').click();
                        check(document.querySelectorAll('#groups fieldset').length === 2, 'Ajout de groupe impossible');
                        document.querySelector('#roll-form').requestSubmit();
                        const deadline = Date.now() + 10000;
                        while (document.querySelector('#controls').disabled) {
                            check(Date.now() < deadline, 'Le formulaire ne reçoit pas le résultat');
                            await new Promise(resolve => setTimeout(resolve, 50));
                        }
                        const display = document.querySelector('#result').textContent;
                        check(display.includes('3d20 − 2') && display.includes('Groupe 2') && display.includes('Total :'), 'Rendu incorrect : ' + display);
                        document.querySelectorAll('#groups .remove-group')[1].click();
                        check(document.querySelectorAll('#groups fieldset').length === 1, 'Suppression de groupe impossible');
                        check(document.querySelector('#groups .remove-group').disabled, 'Le dernier groupe peut être supprimé');
                        window.__diceBridgeTest = { ok: true, rolls, rejected };
                    } catch (error) {
                        window.__diceBridgeTest = { ok: false, error: String(error) };
                    }
                })();
                """);
            String result;
            deadline = SystemClock.elapsedRealtime() + 20000;
            do {
                result = evaluate(activity, "window.__diceBridgeTest");
                assertTrue("Le pont natif ne répond pas", SystemClock.elapsedRealtime() < deadline);
                if ("null".equals(result)) SystemClock.sleep(100);
            } while ("null".equals(result));
            JSONObject response = new JSONObject(result);
            assertTrue(response.toString(), response.getBoolean("ok"));
            assertEquals(12, response.getInt("rolls"));
            assertEquals(17, response.getInt("rejected"));
        } finally {
            instrumentation.runOnMainSync(activity::finish);
        }
    }

    private String evaluate(MainActivity activity, String script) throws Exception {
        CountDownLatch ready = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        instrumentation.runOnMainSync(() -> activity.getBridge().getWebView().evaluateJavascript(script, value -> {
            result.set(value);
            ready.countDown();
        }));
        assertTrue("La WebView ne répond pas", ready.await(5, TimeUnit.SECONDS));
        return result.get();
    }
}

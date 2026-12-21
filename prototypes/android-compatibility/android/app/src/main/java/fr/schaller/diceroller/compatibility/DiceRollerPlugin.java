package fr.schaller.diceroller.compatibility;

import android.os.Build;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;
import org.json.JSONException;

@CapacitorPlugin(name = "DiceRoller")
public class DiceRollerPlugin extends Plugin {
    @PluginMethod
    public void roll(PluginCall call) {
        if (Build.VERSION.SDK_INT < 35) {
            call.reject("Ce premier essai du moteur nécessite Android 15 (API 35) ou supérieur.", "UNSUPPORTED_ANDROID_VERSION");
            return;
        }
        Object groups = call.getData().opt("groups");
        if (!(groups instanceof JSONArray)) {
            call.reject("La liste des groupes de dés est obligatoire.", "INVALID_REQUEST");
            return;
        }
        try {
            call.resolve(NativeDiceEngine.roll((JSONArray) groups));
        } catch (IllegalArgumentException | JSONException exception) {
            call.reject(exception.getMessage(), "INVALID_REQUEST", exception);
        } catch (Exception exception) {
            call.reject("Le moteur Java n’a pas pu effectuer le lancer.", "NATIVE_ROLL_FAILED", exception);
        }
    }
}

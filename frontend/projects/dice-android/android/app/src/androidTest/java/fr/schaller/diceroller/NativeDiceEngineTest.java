package fr.schaller.diceroller;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;
@RunWith(AndroidJUnit4.class)
public class NativeDiceEngineTest {
  @Test public void sharedEngineSupportsAllSevenDiceOffline() throws Exception {
    for (int faces : new int[]{4,6,8,10,12,20,100}) {
      var group = new JSONObject().put("faces", faces).put("quantity", 3).put("modifier", -2);
      var response = NativeDiceEngine.roll(new JSONArray().put(group));
      var rolled = response.getJSONArray("groups").getJSONObject(0);
      var values = rolled.getJSONArray("values");
      assertEquals(3, values.length());
      int total = -2;
      for (int i=0; i<values.length(); i++) { int value=values.getInt(i); assertTrue(value>=1 && value<=faces); total+=value; }
      assertEquals(total, response.getLong("total"));
    }
  }
  @Test public void invalidQuantityIsRejected() throws Exception {
    var group = new JSONObject().put("faces", 6).put("quantity", 0).put("modifier", 0);
    assertThrows(IllegalArgumentException.class, () -> NativeDiceEngine.roll(new JSONArray().put(group)));
  }
}

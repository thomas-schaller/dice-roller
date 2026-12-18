package fr.schaller.diceroller.rest.dto;

import java.util.Objects;

public record DiceGroupRequest(int faces, int quantity, Integer modifier){
    public DiceGroupRequest{
        if (Objects.isNull(modifier))
        {
            modifier= 0;
        }
    }
}

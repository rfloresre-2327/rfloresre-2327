import java.util.*;
public class Practicando{
    public static void main (String[] args){

        double [] temperatura=new double[5];
        for (int i=0; i<5; i++){
          temperatura[i]=45+i;
        }
        System.out.println(Arrays.toString(temperatura));
        for(double temp: temperatura){
            System.out.println(temp);
        }
    }
}
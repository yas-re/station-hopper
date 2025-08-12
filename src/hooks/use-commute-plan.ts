"use client";

import { useState, useEffect, useCallback } from "react";
import { STATIONS, HOME_ADDRESS, WORK_ADDRESS } from "@/lib/mock-data";
import type { CommutePlanFormValues } from "@/lib/types";

const COMMUTE_PLAN_STORAGE_KEY = "commutePlan";

const getDefaultCommutePlan = (): CommutePlanFormValues => ({
  homeAddress: HOME_ADDRESS,
  workAddress: WORK_ADDRESS,
  morningCommute: {
    stations: STATIONS.map((s) => ({ name: s.name, driveTime: 10 })),
  },
  returnCommute: {
    stations: STATIONS.map((s) => ({ name: s.name, driveTime: 15 })),
  },
});


export function useCommutePlan() {
  const [commutePlan, setCommutePlan] = useState<CommutePlanFormValues>(getDefaultCommutePlan());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(COMMUTE_PLAN_STORAGE_KEY);
      if (item) {
        setCommutePlan(JSON.parse(item));
      }
    } catch (error) {
      console.warn(`Error reading localStorage key “${COMMUTE_PLAN_STORAGE_KEY}”:`, error);
    } finally {
        setIsLoaded(true);
    }
  }, []);

  const saveCommutePlan = useCallback((plan: CommutePlanFormValues) => {
    try {
        const value = JSON.stringify(plan);
        setCommutePlan(plan);
        window.localStorage.setItem(COMMUTE_PLAN_STORAGE_KEY, value);
    } catch (error) {
        console.warn(`Error setting localStorage key “${COMMUTE_PLAN_STORAGE_KEY}”:`, error);
    }
  }, []);

  return { commutePlan, setCommutePlan: saveCommutePlan, isLoaded };
}

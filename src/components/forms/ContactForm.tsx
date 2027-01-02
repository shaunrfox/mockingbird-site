import { turnstileKey as TURNSTILE_SITE_KEY } from '../../lib/turnstile';
import { useState, useRef, useEffect } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import {
  Box,
  Button,
  TextInput,
  Textarea,
  Label,
  Text,
  Icon,
} from "@okshaun/components";
import { VStack, Flex } from "@styled-system/jsx";
import { css } from "@styled-system/css";

const WORKER_URL = import.meta.env.PROD
  ? "https://mockingbird-worker.shaunrfox.workers.dev"
  : "http://localhost:8787";


interface ContactFormData {
  topic?: "artist-invitation";
  name: string;
  email: string;
  message: string;
  honeypot?: string;
  turnstileToken: string;
}

type FormStatus = "idle" | "submitting" | "success" | "error";

const hiddenStyle = css({
  position: "absolute",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: "none",
  padding: "0",
  margin: "0",
  width: "1",
  height: "1",
});

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const turnstileRef = useRef<TurnstileInstance>(null);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>();

  useEffect(() => {
    const topic = new URLSearchParams(window.location.search).get("topic");
    if (topic === "artist-invitation" && !getValues("message")) {
      setValue("topic", topic);
      setValue("message", "I’d like an invitation to the Mockingbird Arts artist directory.\n\n");
    }
  }, [getValues, setValue]);

  const onSubmit: SubmitHandler<ContactFormData> = async (data) => {
    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch(`${WORKER_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        setStatus("success");
        reset();
      } else {
        setStatus("error");
        setErrorMessage(
          result.message || "Something went wrong. Please try again.",
        );
      }
    } catch {
      setStatus("error");
      setErrorMessage(
        "Network error. Please check your connection and try again.",
      );
    }
  };

  useEffect(() => {
    if (status === "success") {
      turnstileRef.current?.reset();
    }
  }, [status]);

  if (status === "success") {
    return (
      <Flex flexDir="column" gap="24" p="32" border="default" borderRadius="8">
        <VStack alignItems="start">
          <Text fontSize="24" fontWeight="medium" color="text">
            <Icon
              name="circle-check"
              mr="4"
              mb="-8"
              size="32"
              color="icon.success"
            />
            Thanks for reaching out!
          </Text>
          <Text color="text.subtlest" lineHeight="tight">
            We've received your message and will get back to you soon.
          </Text>
        </VStack>
        <Button
          size="lg"
          iconAfter="jump-back"
          width="fit"
          onClick={() => setStatus("idle")}
        >
          Send another message
        </Button>
      </Flex>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <VStack gap="16" alignItems="end">
        {/* Honeypot field - hidden from humans, bots will fill it */}
        <div className={hiddenStyle} aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            type="text"
            id="website"
            autoComplete="off"
            tabIndex={-1}
            {...register("honeypot")}
          />
        </div>

        <Flex flexDir="column" gap="4" w="full">
          <Label
            htmlFor="name"
            required
            fontSize="16"
            fontFamily="sans"
            color="text"
          >
            Name
          </Label>
          <TextInput
            id="name"
            placeholder="Your name"
            size="lg"
            error={!!errors.name}
            {...register("name", { required: "Name is required" })}
          />
          {errors.name && (
            <Text size="14" color="text.danger">
              {errors.name.message}
            </Text>
          )}
        </Flex>

        <Flex flexDir="column" gap="4" w="full">
          <Label
            htmlFor="email"
            required
            fontSize="16"
            fontFamily="sans"
            color="text"
          >
            Email
          </Label>
          <TextInput
            id="email"
            type="email"
            placeholder="your@email.com"
            size="lg"
            error={!!errors.email}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Please enter a valid email address",
              },
            })}
          />
          {errors.email && (
            <Text size="14" color="text.danger">
              {errors.email.message}
            </Text>
          )}
        </Flex>

        <Flex flexDir="column" gap="4" w="full">
          <Label
            htmlFor="message"
            required
            fontSize="16"
            fontFamily="sans"
            color="text"
          >
            Message
          </Label>
          <Textarea
            id="message"
            placeholder="What’s on your mind?"
            size="lg"
            rows={4}
            error={!!errors.message}
            {...register("message", { required: "Message is required" })}
          />
          {errors.message && (
            <Text size="14" color="text.danger">
              {errors.message.message}
            </Text>
          )}
        </Flex>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Sending..." : "Send Message"}
        </Button>

        <Box>
          {/* The invisible check needs no input, but its frame adds Tab stops
              with no visible focus. inert keeps the keyboard out of it. */}
          <div inert>
            <Turnstile
              ref={turnstileRef}
              siteKey={TURNSTILE_SITE_KEY}
              onSuccess={(token) => setValue("turnstileToken", token)}
              onError={() =>
                setErrorMessage("Verification failed. Please try again.")
              }
              options={{ size: "invisible" }}
            />
          </div>
          {errors.turnstileToken && (
            <Text size="14" color="text.danger">
              Please complete the verification
            </Text>
          )}
        </Box>

        {status === "error" && errorMessage && (
          <Box p="16" bg="bg.danger" borderRadius="8">
            <Text size="14" color="text.danger">
              {errorMessage}
            </Text>
          </Box>
        )}
      </VStack>
    </form>
  );
}
